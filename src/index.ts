/**
 * index.ts
 * --------
 * Entry point. Starts the Express server.
 *
 * TODO (contributors):
 *  - [ ] Add structured logging (e.g. winston or pino) to replace console.log.
 *  - [ ] Tighten CORS — specify an explicit origin allowlist for production.
 *  - [ ] Add rate limiting (e.g. express-rate-limit) before going public.
 *  - [ ] Add security headers (e.g. helmet).
 *  - [ ] Add a /health endpoint that checks anchor reachability, not just process uptime.
 */

import express from 'express';
import cors from 'cors';
import { PORT } from './config';
import ratesRouter from './routes/rates';

const app = express();

app.use(cors());           // TODO: lock down origins for production
app.use(express.json());

// Routes
app.use('/api/v1/rates', ratesRouter);

// Basic health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Stellar Anchor Aggregator running on http://localhost:${PORT}`);
  console.log(`\nTry it:`);
  console.log(
    `  http://localhost:${PORT}/api/v1/rates` +
    `?sell_asset=iso4217:USD` +
    `&buy_asset=stellar:USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN` +
    `&sell_amount=100`,
  );
});
