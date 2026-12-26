# Tests
Run all checks locally (same as CI in `.github/workflows/ci.yml`):
```bash
npm run lint && npm run typecheck && npm test
```
Run only the test suite: `npm test` (Vitest, 8 files, **30 tests**).

| File | Count | Covers |
|---|---|---|
| `tests/engine.test.ts` | 7 | Cost engine: current spend from per-token rates, ordered lever math (hand-checked), no double-counting (levers sum to total savings and caching runs on replacement models), frontier quality guard, non-stacking cache/batch discounts, zero invented savings for an efficient setup, Meterline 20% discount kept separate from headline savings |
| `tests/catalog.test.ts` | 2 | Catalog integrity: all 6 providers present with official provider URLs and current `checkedOn` date, plus worst-case daily intake spend cap `< $5/day` |
| `tests/intake-schema.test.ts` | 3 | LLM output Zod schema: accepts partial extraction with nulls, rejects out-of-range shares, rejects extra keys such as model-invented costs |
| `tests/intake-llm.test.ts` | 3 | LLM intake parser/caller: rejects non-JSON text, nulls unknown models not in catalog, reports timeouts as `timeout` for fallback |
| `tests/intake-route.test.ts` | 5 | `POST /api/intake` guards: `AI_INTAKE_DISABLED=true`, `AI_INTAKE_DISABLED=1`, over-max input length (`>2000` chars), global `spend_cap` (`429`), per-IP `rate_limited` (`429`) |
| `tests/leads-route.test.ts` | 5 | `POST /api/leads`: save + email success, save + graceful `emailed: false` on Resend `403` (unverified domain), invalid email/honeypot `400`, rate limit `429`, missing report `404` |
| `tests/safety.test.ts` | 4 | Safety helpers: UTC daily hashed IP keys (no raw IP stored), upstream Groq `429` -> `spend_cap`, upstream `500` -> `upstream_error`, lead form honeypot rejection |
| `tests/report.test.ts` | 1 | Public report snapshot drops free-text labels that could identify a company |
