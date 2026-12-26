# Model tiers

## Placement rule
We use the **Artificial Analysis (AA) Intelligence Index** as a common public anchor across providers:
- **frontier:** ~55 or higher
- **mid:** ~35 to 54
- **small:** below ~35

Because AA scores shift substantially with **reasoning-effort settings** (`low`, `medium`, `high`, `max`) and index revisions, borderline placements are flagged explicitly as **judgment**. Cut-offs themselves are product judgment, not a provider standard.

## Task-type eligibility
- **frontier & mid** models are eligible for all 6 task types: `chat`, `classification_extraction`, `summarisation`, `code_generation`, `rag_qa`, and `agentic`.
- **small** models are eligible for `chat`, `classification_extraction`, `summarisation`, and `rag_qa`, and **excluded** from `code_generation` and `agentic` work.
- *Why this is judgment:* AA's composite score blends general, knowledge, coding, and science suites rather than giving separate verified pass/fail thresholds per task type. Always evaluate on your own prompts before switching.

## Provider coverage & tier gaps
- **Anthropic:** Frontier (`Opus 5.6`, `Sonnet 5.6`) + Small (`Haiku 5.5`). No separate mid-tier model is currently listed between Sonnet 5.6 and Haiku 5.5; at max reasoning effort Haiku 5.5 reaches mid-tier AA scores, while at low/medium effort it sits in `small`.
- **OpenAI:** Full 3-tier coverage (`GPT-6.3 Astra`, `GPT-6.2 Sol`, `GPT-6 Luna`).
- **Google Gemini:** Full 3-tier coverage (`Gemini 4 Neon`, `Gemini 3.8 Flash`, `Gemini 3.5 Flash-Lite`).
- **Mistral:** No current frontier-tier model reaches AA ~55+; `Mistral Large 4` and `Medium 3.5` are placed in `mid` by capability/positioning (see caveats below), and `Small 4` is `small`.
- **DeepSeek:** DeepSeek only lists **two** API models (`deepseek-v4-pro`, `deepseek-flash`), so there is no third tier. Both are placed in `mid` (no DeepSeek model hits the ~55+ frontier cut-off across general AA scores, though V4 Pro leads several open-weight coding suites at high reasoning effort).
- **Groq (open-weight hosting):** `Qwen3.8 27B` and `GPT-OSS 120B` are placed in `mid` (conservative relative to max-effort open-weight scores), and `GPT-OSS 20B` is placed in `small` as Groq's lightweight routing target.

## Model table

| Provider | Model | Engine Tier | Eligible Tasks | Evidence & Reasoning-Effort Notes | Source | Checked |
|---|---|---|---|---|---|---|
| Anthropic | Claude Opus 5.6 | `frontier` | All 6 | AA Index ~65 (max/xhigh) | https://artificialanalysis.ai/ | 2026-12-26 |
| Anthropic | Claude Sonnet 5.6 | `frontier` | All 6 | AA Index ~59 (high/max) | https://artificialanalysis.ai/ | 2026-12-26 |
| Anthropic | Claude Haiku 5.5 | `small` | Light 4 (not code/agentic) | **Judgment:** AA ~29 (low) / ~34 (medium) / ~43 (max); placed `small` at default effort | https://artificialanalysis.ai/ | 2026-12-26 |
| OpenAI | GPT-6.3 Astra | `frontier` | All 6 | AA Index ~61 (max) | https://artificialanalysis.ai/ | 2026-12-26 |
| OpenAI | GPT-6.2 Sol | `mid` | All 6 | **Judgment:** AA ~54–57 (borderline `mid`/`frontier` at max effort; placed `mid` conservatively) | https://artificialanalysis.ai/ | 2026-12-26 |
| OpenAI | GPT-6 Luna | `small` | Light 4 | AA Index ~24 (max) | https://artificialanalysis.ai/ | 2026-12-26 |
| Google | Gemini 4 Neon | `frontier` | All 6 | AA Index ~59 (xhigh) | https://artificialanalysis.ai/ | 2026-12-26 |
| Google | Gemini 3.8 Flash | `mid` | All 6 | AA Index ~41 | https://artificialanalysis.ai/ | 2026-12-26 |
| Google | Gemini 3.5 Flash-Lite | `small` | Light 4 | **Judgment:** AA Index ~36 (high-throughput positioning; kept `small` as Google's cheapest tier) | https://artificialanalysis.ai/ | 2026-12-26 |
| Mistral | Mistral Large 4 | `mid` | All 6 | **Judgment:** AA preview ~24–38 depending on effort/version; positioned as Mistral's flagship MoE generalist | https://docs.mistral.ai/getting-started/models/ | 2026-12-26 |
| Mistral | Mistral Medium 3.5 | `mid` | All 6 | **Judgment:** AA ~29.9; kept `mid` by Mistral's agentic/coding positioning (superseded by Large 4) | https://docs.mistral.ai/getting-started/models/ | 2026-12-26 |
| Mistral | Mistral Small 4 | `small` | Light 4 | **Judgment:** Open-weight hybrid efficiency model (Apache 2.0); no standalone AA score verified | https://docs.mistral.ai/getting-started/models/ | 2026-12-26 |
| DeepSeek | DeepSeek V4 Pro | `mid` | All 6 | **Judgment:** AA ~52 (high-effort open-weight coding leader); older non-reasoning mirrors show ~23. Only 2 DeepSeek models exist | https://artificialanalysis.ai/ | 2026-12-26 |
| DeepSeek | DeepSeek Flash | `mid` | All 6 | **Judgment:** AA ~31–47 depending on effort/revision; placed `mid` for speed/cost tier | https://artificialanalysis.ai/ | 2026-12-26 |
| Groq | Qwen3.8 27B | `mid` | All 6 | AA Index ~52 (high/extended effort; strong SWE-bench Pro / tool use) | https://artificialanalysis.ai/ | 2026-12-26 |
| Groq | GPT-OSS 120B | `mid` | All 6 | **Judgment:** AA ~58 reported on max reasoning; placed `mid` conservatively as a hosted open-weight workhorse | https://artificialanalysis.ai/ | 2026-12-26 |
| Groq | GPT-OSS 20B | `small` | Light 4 | **Judgment:** AA ~48 reported on max reasoning; placed `small` conservatively as Groq's lowest-cost routing model | https://artificialanalysis.ai/ | 2026-12-26 |

## Verification caveat
Scores above were gathered from public index summaries on `2026-12-26` (Chrome remote debugging was unavailable to open interactive Artificial Analysis tables directly). Any row marked **Judgment** combines published index ranges with provider positioning and should be treated as a starting point, not an absolute guarantee of task quality.
