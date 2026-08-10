# Contributing to Stellar Anchor Aggregator

This project is intentionally skeletal. The core structure is in place — your job is to build on it.

---

## Project overview

This service queries exchange rates from Stellar Anchors using the [SEP-38 RFQ API](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0038.md). It:

1. Reads a list of anchor domains from `src/config.ts`
2. Fetches each anchor's `stellar.toml` to find its SEP-38 server URL
3. Calls that server's `/price` endpoint in parallel
4. Returns all quotes sorted best-rate first

---

## Getting started

```bash
git clone <repo>
cd stellar-anchor-aggregator
npm install
cp .env.example .env
npm run dev
```

Test it:
```
GET http://localhost:3000/api/v1/rates?sell_asset=iso4217:USD&buy_asset=stellar:USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN&sell_amount=100
```

---

## Project structure

```
src/
  index.ts          # Express server entry point
  config.ts         # Anchor list + env config — start here to add anchors
  types.ts          # Shared TypeScript interfaces
  routes/
    rates.ts        # GET /api/v1/rates route handler
  services/
    aggregator.ts   # Core fan-out + quote collection logic
```

---

## How to add a new anchor

Open `src/config.ts` and add an entry to the `ANCHORS` array:

```ts
export const ANCHORS: AnchorConfig[] = [
  { domain: 'testanchor.stellar.org', name: 'SDF Test Anchor' },
  { domain: 'your-anchor.example.com', name: 'Your Anchor Name' }, // add here
];
```

That's it. The aggregator will automatically:
- Fetch its `stellar.toml`
- Locate the `ANCHOR_QUOTE_SERVER` field
- Query the `/price` endpoint
- Include it in the response

---

## Open tasks (good first contributions)

These are marked with `TODO` comments throughout the code. Pick one:

### Anchors
- [ ] **Add more anchors** to `src/config.ts` — find live SEP-38 anchors at [stellar.org/ecosystem/anchors](https://stellar.org/ecosystem/anchors)
- [ ] **Dynamic anchor discovery** — instead of a hardcoded list, fetch and parse `https://www.stellar.org/anchors.json` at startup

### Performance
- [ ] **Cache stellar.toml lookups** — `getSep38Url()` in `aggregator.ts` re-fetches on every request. Add an in-memory cache (TTL ~5 min)
- [ ] **Retry logic** — add 1–2 retries with backoff in `fetchQuote()` for transient errors

### Reliability
- [ ] **Circuit breaker** — skip anchors that have failed repeatedly in the last N minutes
- [ ] **Partial failure response** — when some anchors fail, indicate that in the response rather than silently returning fewer results

### API
- [ ] **Input validation** — validate SEP-38 asset format and numeric `sell_amount` in `routes/rates.ts`
- [ ] **`context` param** — expose `context` (sep6 | sep24 | sep31) as a query param and thread it through to anchors

### Production hardening
- [ ] **Structured logging** — replace `console.log/error` with `winston` or `pino`
- [ ] **Rate limiting** — add `express-rate-limit` to `index.ts`
- [ ] **Security headers** — add `helmet` to `index.ts`
- [ ] **CORS lockdown** — restrict allowed origins for production
- [ ] **Tests** — add `jest` or `vitest` and write unit tests for `aggregator.ts` and `validateQuery`
- [ ] **Dockerfile** — containerize the service

---

## Contribution workflow

1. Fork the repo and create a branch: `git checkout -b feat/your-feature`
2. Make your change — keep PRs focused on one task
3. Verify it compiles: `npm run build`
4. Open a pull request with a short description of what you changed and why

---

## SEP-38 reference

- Spec: https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0038.md
- Test anchor: https://testanchor.stellar.org/.well-known/stellar.toml
- `/price` endpoint docs: SEP-38 section 4.1
