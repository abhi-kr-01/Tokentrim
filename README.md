# TokenTrim
TokenTrim estimates what an LLM API bill could be with cheaper models, prompt caching and batch pricing. It is for engineers and founders who pay for LLM APIs and have not revisited their first model choice.

**Live:** https://tokentrim-chi-three.vercel.app

## Screenshots and demo
TODO: screenshot 1 (form)
TODO: screenshot 2 (results)
TODO: screenshot 3 (shared report)
TODO: demo video link

## Quick start
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```
Deploy: import the repo into Vercel, add the variables below and deploy. Database tables are created on first use.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres: reports, leads, rate limits |
| `GROQ_API_KEY` | Plain-English intake |
| `RESEND_API_KEY` | Report email |
| `APP_URL` | Base URL used in emails |
| `EMAIL_FROM`, `GROQ_MODEL`, `AI_INTAKE_DISABLED` | Optional |

## Decisions
1. **AI only reads text.** All math is typed code, so results are repeatable and testable. The cost is that the advice cannot reason about an unusual workload.
2. **Levers run in order** (downgrade, routing, caching, batch), each on what the last one left. This avoids double-counting, but a different order would split the credit differently.
3. **Meterline's discount is shown separately.** Headline savings are smaller and do not depend on buying anything.
4. **Limits live in Postgres**, not memory, so they hold across serverless instances. It costs extra database calls, and AI is off if the database is down.
5. **Prices are a checked-in file.** Every change is reviewable, but prices go stale until someone updates them.

## Limitations
- Quality tiers are provisional judgment. Prices need checking against official pages (`PRICING_SOURCES.md`).
- DeepSeek has no mid tier. Long-prompt surcharges and cache storage fees are not modelled.
- Without a verified Resend domain, email reaches only the account owner.
- The lead form has a honeypot and per-IP and daily limits, but no CAPTCHA.
