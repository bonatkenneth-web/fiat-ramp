/**
 * routes/rates.ts
 * ---------------
 * GET /api/v1/rates — returns aggregated exchange rate quotes.
 *
 * Required query params:
 *   sell_asset   e.g. iso4217:USD
 *   buy_asset    e.g. stellar:USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN
 *   sell_amount  e.g. 100
 *
 * TODO (contributors):
 *  - [ ] Add input validation middleware (validate SEP-38 asset format, numeric sell_amount).
 *  - [ ] Add authentication / API key check if this becomes a private service.
 *  - [ ] Add a query param for `context` (sep6 | sep24 | sep31) and pass it through.
 */

import { Router, Request, Response } from 'express';
import { aggregateQuotes } from '../services/aggregator';
import { QuoteRequest, RatesResponse } from '../types';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { sell_asset, buy_asset, sell_amount } = req.query;

  // Basic presence check — contributors: replace with a proper validation layer
  if (!sell_asset || !buy_asset || !sell_amount) {
    res.status(400).json({
      error: 'Missing required params: sell_asset, buy_asset, sell_amount',
    });
    return;
  }

  try {
    const request: QuoteRequest = {
      sell_asset: sell_asset as string,
      buy_asset: buy_asset as string,
      sell_amount: sell_amount as string,
    };

    const quotes = await aggregateQuotes(request);

    const response: RatesResponse = {
      count: quotes.length,
      best_rate: quotes[0] ?? null,
      quotes,
    };

    res.json(response);
  } catch (err) {
    console.error('[rates] Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
