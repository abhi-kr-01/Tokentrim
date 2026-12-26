# Pricing sources

All prices below are in USD per 1M tokens, checked on **2026-12-26** via official provider domain documentation.

> **Verification note:** Because Chrome remote debugging was not active in this session, prices were checked via web search grounding constrained to official provider domains (`claude.com`, `openai.com`, `ai.google.dev`, `docs.mistral.ai`, `api-docs.deepseek.com`, `console.groq.com`). Re-verify live JS-rendered pricing tables before launch.

### Global modelling assumptions
- Minimum prefix length for prompt caching: `1,024` tokens (applied uniformly).
- Cache storage fees (Google explicit caches), long-context multipliers (OpenAI `>272K`, Anthropic Haiku 5.5 `>100K`), and regional endpoint markups (Anthropic US `+10%`, Mistral regional `+10%`) are **not** modelled.
- Batch + prompt caching stacking is enabled only for **Anthropic**, **OpenAI**, and **Google**, where documentation confirms both apply together. Groq explicitly does not stack them; Mistral stacking is unconfirmed (`false`).
- Where a provider omits an explicit cache-write multiplier (Google current rate, Mistral, DeepSeek, Groq), cache write is assumed equal to standard input price.
- **Upcoming Google changes:** Gemini 3.8 Flash introductory rates expire on **2026-12-31** (rising to `$1.50 / $7.50` on `2027-01-01`), and Gemini 4 cache writes transition to `1.25x` (`$3.75`) on `2027-01-12`.

## Anthropic
- Claude Opus 5.6 (`claude-opus-5-6`): input $4.00 / output $20.00 per 1M tokens — https://claude.com/pricing — checked 2026-12-26
  - Prompt caching: write $5.00 (5-min TTL; 1-hr TTL $8.00) / read $0.20 per 1M tokens — https://claude.com/pricing — checked 2026-12-26
  - Batch API: input $2.00 / output $10.00 per 1M tokens (50% off; stacks with caching) — https://claude.com/pricing — checked 2026-12-26
- Claude Sonnet 5.6 (`claude-sonnet-5-6`): input $2.00 / output $10.00 per 1M tokens — https://claude.com/pricing — checked 2026-12-26
  - Prompt caching: write $2.50 (5-min TTL; 1-hr TTL $4.00) / read $0.10 per 1M tokens — https://claude.com/pricing — checked 2026-12-26
  - Batch API: input $1.00 / output $5.00 per 1M tokens (50% off; stacks with caching) — https://claude.com/pricing — checked 2026-12-26
- Claude Haiku 5.5 (`claude-haiku-5-5`, ≤100K tokens): input $0.10 / output $0.50 per 1M tokens — https://claude.com/pricing — checked 2026-12-26
  - Prompt caching: write $0.125 (5-min TTL; 1-hr TTL $0.20) / read $0.01 per 1M tokens — https://claude.com/pricing — checked 2026-12-26
  - Batch API: input $0.05 / output $0.25 per 1M tokens (50% off; stacks with caching) — https://claude.com/pricing — checked 2026-12-26
  - Caveat: prompts >100K tokens bill at $0.50 input / $2.50 output.

## OpenAI
- GPT-6.3 Astra (`gpt-6.3-astra`, ≤272K context): input $8.00 / output $40.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-26
  - Prompt caching: write $10.00 (30-min; 12-hr $20.00) / read $0.40 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-26
  - Batch API: input $4.00 / output $20.00 per 1M tokens (50% off; stacks with caching) — https://openai.com/api/pricing/ — checked 2026-12-26
- GPT-6.2 Sol (`gpt-6.2-sol`, ≤272K context): input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-26
  - Prompt caching: write $2.50 (30-min; 12-hr $5.00) / read $0.10 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-26
  - Batch API: input $1.00 / output $5.00 per 1M tokens (50% off; stacks with caching) — https://openai.com/api/pricing/ — checked 2026-12-26
- GPT-6 Luna (`gpt-6-luna`, ≤272K context): input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-26
  - Prompt caching: write $0.125 (30-min; 12-hr $0.25) / read $0.01 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-26
  - Batch API: input $0.05 / output $0.25 per 1M tokens (50% off; stacks with caching) — https://openai.com/api/pricing/ — checked 2026-12-26
  - Caveat: prompts >272K tokens double input, cached, and output rates.

## Google Gemini
- Gemini 4 Neon (`gemini-4-neon`): input $3.00 / output $15.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $3.00 (rises to $3.75 on 2027-01-12) / read $0.15 per 1M tokens (implicit caching) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Batch API: input $1.50 / output $7.50 per 1M tokens (50% off; caching supported in batch) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
- Gemini 3.8 Flash (`gemini-3.8-flash`, intro rate through 2026-12-31): input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $0.75 / read $0.075 per 1M tokens (storage $0.50/1M/hr not modelled) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Batch API: input $0.375 / output $1.875 per 1M tokens (50% off) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Caveat: on 2027-01-01, standard rates move to $1.50 input / $7.50 output / $0.15 cache read.
- Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Prompt caching: write $0.30 / read $0.03 per 1M tokens (storage $1.00/1M/hr not modelled) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26
  - Batch API: input $0.15 / output $1.25 per 1M tokens (50% off assumption; one regional/flex snippet listed $0.30 / $1.25 — verify directly) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-26

## Mistral
- Mistral Large 4 (`mistral-large-4`, API alias `mistral-large-4-0`): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Batch API: input $0.35 / output $1.05 per 1M tokens (50% off; stacking with caching unconfirmed) — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
- Mistral Medium 3.5 (`mistral-medium-3-5`, superseded by Large 4 but still available): input $1.50 / output $7.50 per 1M tokens — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Prompt caching: write $1.50 / read $0.15 per 1M tokens — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Batch API: input $0.75 / output $3.75 per 1M tokens (50% off) — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
- Mistral Small 4 (`mistral-small-2603`): input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Prompt caching: not listed / not applicable on official docs (`cache: null` in engine) — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Batch API: input $0.075 / output $0.30 per 1M tokens (50% off) — https://docs.mistral.ai/getting-started/models/ — checked 2026-12-26
  - Caveat: EU/US regional endpoints add +10%.

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`, `DeepSeek-V4-Pro-0813`): input $1.32 / output $3.96 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-26
  - Prompt caching: write $1.32 (cache miss) / read $0.044 (cache hit) per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-26
  - Batch API: not offered (`batch: null`). Off-peak hours (outside 01:00–04:00 and 06:00–10:00 UTC Mon–Fri) are 50% lower ($0.66 / $0.022 / $1.98).
- DeepSeek Flash (`deepseek-flash`, `DeepSeek-V4.1-Flash`): input $0.30 / output $1.20 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-26
  - Prompt caching: write $0.30 (cache miss) / read $0.006 (cache hit) per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-26
  - Batch API: not offered (`batch: null`). Off-peak hours are 50% lower ($0.15 / $0.003 / $0.60).

## Groq (hosted open-weight models)
- Qwen3.8 27B (`qwen/qwen3.8-27b`, preview): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Prompt caching: not offered for preview models (`cache: null`) — https://console.groq.com/docs/models — checked 2026-12-26
  - Batch API: input $0.40 / output $2.00 per 1M tokens (50% off; does not stack with caching) — https://console.groq.com/docs/models — checked 2026-12-26
- GPT-OSS 120B (`openai/gpt-oss-120b`, production): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Prompt caching: write $0.33 / read $0.17 per 1M tokens (automatic ~50% hit discount, 2-hr TTL) — https://console.groq.com/docs/models — checked 2026-12-26
  - Batch API: input $0.165 / output $0.355 per 1M tokens (50% off; does not stack with caching) — https://console.groq.com/docs/models — checked 2026-12-26
  - Caveat: some older third-party mirrors still cite Groq's pre-increase rate ($0.15 / $0.60).
- GPT-OSS 20B (`openai/gpt-oss-20b`, production): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-26
  - Prompt caching: write $0.17 / read $0.09 per 1M tokens (automatic ~50% hit discount, 2-hr TTL) — https://console.groq.com/docs/models — checked 2026-12-26
  - Batch API: input $0.085 / output $0.18 per 1M tokens (50% off; does not stack with caching) — https://console.groq.com/docs/models — checked 2026-12-26
  - Caveat: some older mirrors still cite pre-increase rates ($0.075 / $0.30).
