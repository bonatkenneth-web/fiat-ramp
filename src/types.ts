/**
 * types.ts
 * --------
 * Shared type definitions for the aggregator.
 * Contributors: extend or modify these types as you add new anchors or SEP support.
 */

// A single anchor entry. Add new anchors in config.ts using this shape.
export interface AnchorConfig {
  /** Root domain, e.g. "testanchor.stellar.org" */
  domain: string;
  /** Human-readable label shown in API responses */
  name: string;
}

// What the caller sends to /api/v1/rates
export interface QuoteRequest {
  /** SEP-38 asset being sold, e.g. "iso4217:USD" */
  sell_asset: string;
  /** SEP-38 asset being bought, e.g. "stellar:USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN" */
  buy_asset: string;
  /** Decimal amount to sell, e.g. "100" */
  sell_amount: string;
}

// What we return for one anchor's quote
export interface QuoteResult {
  anchor_name: string;
  domain: string;
  price: string;
  sell_amount: string;
  buy_amount: string;
  fee: {
    total: string;
    asset: string;
  };
}

// Shape of the GET /api/v1/rates response
export interface RatesResponse {
  count: number;
  best_rate: QuoteResult | null;
  quotes: QuoteResult[];
}
