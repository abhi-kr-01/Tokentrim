# Retro

> **Every section below is marked `DRAFT — needs Abhi's review`.** Facts reference only real git history and code changes in this repo. Replace or expand every personal detail, story, and self-rating with your own real experience before submitting.

## 1. The hardest bug you hit, and how you found it
> **DRAFT — needs Abhi's review**

One concrete issue surfaced during the audit and Phase 2 review was the interaction of pricing assumptions and fallback guards across files rather than a single syntax error. First, `src/app/api/intake/route.ts` checked `AI_INTAKE_DISABLED === "1"`, so setting `AI_INTAKE_DISABLED=true` in an environment silently left AI intake enabled instead of failing closed. Second, in `src/lib/llm/limits.ts`, the SHA-256 IP hash salt used `new Date().toDateString()` in Node while Postgres stored `current_date` in UTC, which can drift across midnight depending on server timezone. Third, in `src/lib/catalog/index.ts`, several models carried third-party pricing links and conservative flags that did not match official documentation — for example, `mistral-small-2603` assumed prompt caching existed when Mistral's docs list it as N/A, `gemini-4-neon` omitted implicit cache reads, and OpenAI/Google had `batchStacksWithCache` forced to `false`. On the frontend, running mobile Lighthouse revealed Best Practices dropped to `96` solely because `/favicon.ico` returned `404` in the console. **Abhi to add:** describe the single hardest bug *you* personally debugged during the Dec 24 build (what you suspected first, what you tried, and what fixed it).

## 2. A decision you reversed
> **DRAFT — needs Abhi's review**

The git history shows at least two clear reversals from the initial pass. First, in commit `1955bb7` (`fix: correct model tiers from benchmark scores`), model tiers initially assigned by price and provider naming were overridden after checking benchmark scores — which then swung back in Phase 2 once reasoning-effort variance became obvious (for example, `DeepSeek V4 Pro` and `Mistral Large 4` had been moved all the way down to `small` based on low non-reasoning mirror scores, even though high-effort Artificial Analysis runs place them higher; we corrected both to `mid` and documented the reasoning-effort range honestly). Second, the initial README referenced `tokentrimm.vercel.app`, which was switched to `tokentrim-chi-three.vercel.app` to match the working Vercel deployment and repository About link. Third, `batchStacksWithCache` started strictly as `provider === "anthropic"` until checking official OpenAI and Google docs showed both support caching alongside batch jobs. **Abhi to add:** explain in your own voice which decision you personally changed your mind on during the week and what evidence convinced you.

## 3. How your intake prompt evolved
> **DRAFT — needs Abhi's review**

The intake design in `src/lib/llm/intake.ts` and `src/lib/schemas/intake.ts` deliberately separates extraction from calculation. The prompt restricts the model to strict JSON with nullable fields, an `inferred` array for estimates, a dynamic allow-list of `CATALOG` models, and an explicit rule never to output prices, costs, or recommendations. On top of the prompt, `IntakeResponseSchema` uses `z.strictObject` so extra keys (such as invented monthly costs) are rejected, and `parseIntake` resets any unrecognised `modelId` to `null`. Notice also `reasoning_effort: "low"` and `temperature: 0` were added so extraction stays deterministic, fast, and under the 10-second timeout on `openai/gpt-oss-120b`. During Phase 1 we also strengthened the UI fallback messages in `intake-box.tsx` so `disabled`, `invalid_output`, `upstream_error`, `timeout`, `rate_limited`, and `spend_cap` all steer users cleanly to the manual form. **Abhi to add:** paste one real plain-English input that broke an early version of your prompt, what the model returned, and the exact rule or schema tweak that fixed it (and mirror it in `PROMPTS.md`).

## 4. How you used AI coding tools
> **DRAFT — needs Abhi's review**

AI coding tools were used substantially in this project — both to draft the initial codebase and documents on Dec 24 (Claude, as noted in the original RETRO template) and during the Dec 26 audit, hardening, testing, Lighthouse check, and documentation polish pass (Antigravity). They were used to scaffold TypeScript/Next.js files, write Vitest unit and route tests, verify schema guards, run Lighthouse, and tighten Markdown structure against the assignment brief. Things **not** delegated blindly to AI: real-world customer interviews (`CUSTOMER_CONVERSATIONS.md` remains unfilled until completed by hand), personal `BUILD_LOG.md` hours and reflections, live demo video recording, and trusting AI-generated pricing/tier claims without verification. One concrete error caught during review was that early AI-drafted pricing/tier entries relied on third-party blogs and flagged `Mistral Large 4` and `DeepSeek V4 Pro` as `small`, while `AI_INTAKE_DISABLED=true` was missed by a strict `=== "1"` check, and `README.md` referenced the wrong Vercel URL. **Abhi to add:** confirm which AI tools you used, what you trusted them with vs. checked manually, and one specific mistake you caught yourself.

## 5. Self-rating (1 to 10)
> **DRAFT — needs Abhi's review — do NOT submit blank placeholders or invented scores**

- **Discipline:** TODO (1–10) — One sentence of honest reasoning (e.g., reflect on committing across 1–2 calendar days instead of 5+ days across the week).
- **Code quality:** TODO (1–10) — One sentence of honest reasoning (e.g., strict TypeScript, Zod schemas, 30 passing tests, CI workflow).
- **Design sense:** TODO (1–10) — One sentence of honest reasoning (e.g., minimal initial UI upgraded in Phase 4 to 100/100/100/100 local Lighthouse).
- **Problem-solving:** TODO (1–10) — One sentence of honest reasoning.
- **Product thinking:** TODO (1–10) — One sentence of honest reasoning (e.g., keeping Meterline's 20% discount separate, honest `<$50/mo` state, growth loop share page).
