# TokenTrim
TokenTrim estimates what an LLM API bill could be with cheaper models, prompt caching, and batch pricing. It is built for engineers and founders who pay for LLM APIs and have not revisited their first model choice.

**Live:** https://tokentrim-chi-three.vercel.app

## Screenshots and demo
**Demo video:** `TODO: paste your demo video link here (e.g. Loom / YouTube unlisted URL)`

### Form, hero & plain-English intake (Light)
![TokenTrim redesigned hero, 3-step guide, and plain-English intake](docs/screenshots/form-desktop.png)

### Cost breakdown & results (Light)
![TokenTrim redesigned results card with large savings headline and patterned lever chart](docs/screenshots/results-desktop.png)

### Cost breakdown & results (Dark mode)
![TokenTrim dark mode results card](docs/screenshots/results-dark-desktop.png)

### Mobile viewport
![TokenTrim redesigned mobile view](docs/screenshots/mobile-home.jpg)


## Quick start
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```
Deploy: import the repo into Vercel, add the variables below, and deploy. Database tables (`reports`, `leads`, `intake_usage`) are created automatically on first use.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres: reports, leads, rate limits |
| `GROQ_API_KEY` | Plain-English intake (`openai/gpt-oss-120b`) |
| `RESEND_API_KEY` | Report email via Resend |
| `APP_URL` | Base URL used in emails and OG metadata (`https://tokentrim-chi-three.vercel.app`) |
| `EMAIL_FROM`, `GROQ_MODEL`, `AI_INTAKE_DISABLED` | Optional (`AI_INTAKE_DISABLED=true` disables AI intake) |

## Decisions
1. **AI only reads text.** All math is typed deterministic code, so results are repeatable and testable. The cost is that advice cannot reason about unusual workload quirks.
2. **Levers run in order** (downgrade, routing, caching, batch), each on what the last one left. This prevents double-counting, though a different order would split credit differently.
3. **Meterline's discount is shown separately.** Headline savings are smaller and do not depend on buying anything.
4. **Limits live in Postgres**, not memory, so they hold across serverless instances. It adds DB queries and fails closed (AI is off) if Postgres is unreachable.
5. **Prices are a checked-in file.** Every price change is reviewable in git, though rates go stale until updated from official provider docs (`PRICING_SOURCES.md`).

## Limitations
- Quality tiers combine Artificial Analysis scores with documented judgment across reasoning-effort settings (`MODEL_TIERS.md`).
- Prices were verified on `2026-12-26` via official provider domain documentation (`PRICING_SOURCES.md`); Gemini 3.8 Flash intro pricing expires `2026-12-31`, and long-prompt surcharges / cache storage fees are not modelled.
- DeepSeek lists only two API models (no third tier) and no batch API; Mistral Small 4 caching is unconfirmed (`null`).
- Without a verified Resend domain (`EMAIL_FROM` unset), email reaches only the account owner; saved reports remain shareable via the on-screen link and **Copy link** button.
- The lead form uses a honeypot and per-IP/global daily limits, not a CAPTCHA.
