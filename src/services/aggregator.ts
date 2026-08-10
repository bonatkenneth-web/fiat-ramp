/**
 * aggregator.ts
 * -------------
 * Core aggregation logic.
 *
 * Flow per request:
 *   1. For each anchor in config, resolve its stellar.toml to find the SEP-38 server URL.
 *   2. Call that server's /price endpoint with the quote request.
 *   3. Collect all valid responses, sort by best rate, return.
 *
 * TODO (contributors — good first issues):
 *  - [ ] Cache stellar.toml lookups so we don't re-fetch on every request.
 *        Suggested TTL: 5 minutes. Key: anchor domain.
 *  - [ ] Add retry logic (1–2 retries with backoff) for transient anchor errors.
 *  - [ ] Add a circuit breaker so repeatedly failing anchors are skipped temporarily.
 *  - [ ] Return a partial-failure indicator when some (but not all) anchors fail.
 *  - [ ] Support SEP-6 and SEP-31 contexts in addition to SEP-24.
 */

import axios from 'axios';
import { StellarToml } from '@stellar/stellar-sdk';
import { AnchorConfig, QuoteRequest, QuoteResult } from '../types';
import { ANCHORS, ANCHOR_TIMEOUT_MS } from '../config';

/**
 * Resolves the SEP-38 quote server URL from a domain's stellar.toml.
 * Returns null if the anchor doesn't advertise one.
 *
 * TODO: cache this result per domain.
 */
async function getSep38Url(domain: string): Promise<string | null> {
  try {
    const toml = await StellarToml.Resolver.resolve(domain);
    return toml.ANCHOR_QUOTE_SERVER ?? toml.DIRECT_PAYMENT_SERVER ?? null;
  } catch {
    console.error(`[aggregator] Failed to resolve stellar.toml for ${domain}`);
    return null;
  }
}

/**
 * Fetches a single quote from one anchor's SEP-38 /price endpoint.
 * Returns null on any failure so the aggregator can skip it cleanly.
 *
 * TODO: add retry logic here.
 */
async function fetchQuote(
  anchor: AnchorConfig,
  request: QuoteRequest,
): Promise<QuoteResult | null> {
  const serverUrl = await getSep38Url(anchor.domain);
  if (!serverUrl) return null;

  try {
    const { data } = await axios.get(`${serverUrl}/price`, {
      params: {
        sell_asset: request.sell_asset,
        buy_asset: request.buy_asset,
        sell_amount: request.sell_amount,
        context: 'sep24',
      },
      timeout: ANCHOR_TIMEOUT_MS,
    });

    return {
      anchor_name: anchor.name,
      domain: anchor.domain,
      price: data.price,
      sell_amount: data.sell_amount,
      buy_amount: data.buy_amount,
      fee: {
        total: data.fee.total,
        asset: data.fee.asset,
      },
    };
  } catch {
    // Anchor doesn't support this pair, or is temporarily unreachable.
    // TODO: distinguish these cases and log appropriately.
    return null;
  }
}

/**
 * Queries all configured anchors in parallel and returns valid quotes
 * sorted best-rate first (highest buy_amount).
 *
 * Uses Promise.allSettled so one failing anchor never blocks the others.
 */
export async function aggregateQuotes(
  request: QuoteRequest,
): Promise<QuoteResult[]> {
  const settled = await Promise.allSettled(
    ANCHORS.map((anchor) => fetchQuote(anchor, request)),
  );

  const quotes: QuoteResult[] = [];
  for (const result of settled) {
    if (result.status === 'fulfilled' && result.value !== null) {
      quotes.push(result.value);
    }
  }

  // Best rate first — highest buy_amount wins for the user
  quotes.sort((a, b) => parseFloat(b.buy_amount) - parseFloat(a.buy_amount));

  return quotes;
}
