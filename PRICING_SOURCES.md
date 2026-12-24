# Pricing sources
[VERIFY WITH REAL DATA] Most links are third-party copies; replace each with the official pricing page after checking it.

Assumptions and gaps: 1024-token cache minimum everywhere; cache write equals input price for Google, Mistral, DeepSeek and Groq; cache storage fees and long-prompt surcharges are not modelled; DeepSeek uses peak rates; Gemini 3.8 Flash rates are due to rise on 1 January 2027; batch is assumed not to stack with caching outside Anthropic.

- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://claude.com/pricing — checked 2026-12-24
  - Prompt caching: write $5 / read $0.2; batch: $2 / $10
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://claude.com/pricing — checked 2026-12-24
  - Prompt caching: write $2.5 / read $0.1; batch: $1 / $5
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://claude.com/pricing — checked 2026-12-24
  - Prompt caching: write $0.125 / read $0.01; batch: $0.05 / $0.25
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://aistackguides.com/blog/openai-api-pricing-2026 — checked 2026-12-24
  - Prompt caching: write $10 / read $0.4; batch: $4 / $20
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://aistackguides.com/blog/openai-api-pricing-2026 — checked 2026-12-24
  - Prompt caching: write $2.5 / read $0.1; batch: $1 / $5
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://aistackguides.com/blog/openai-api-pricing-2026 — checked 2026-12-24
  - Prompt caching: write $0.125 / read $0.01; batch: $0.05 / $0.25
- Gemini 4 Argon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Prompt caching: not confirmed; batch: $2 / $10
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $0.75 / read $0.075; batch: $0.375 / $1.875
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
  - Prompt caching: write $0.3 / read $0.03; batch: $0.15 / $1.25
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://www.maximem.ai/blog/mistral-api-pricing-2026 — checked 2026-12-24
  - Prompt caching: write $0.7 / read $0.07; batch: $0.35 / $1.05
- Mistral Medium 3.5: input $1.5 / output $7.5 per 1M tokens — https://www.maximem.ai/blog/mistral-api-pricing-2026 — checked 2026-12-24
  - Prompt caching: write $1.5 / read $0.15; batch: $0.75 / $3.75
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://www.maximem.ai/blog/mistral-api-pricing-2026 — checked 2026-12-24
  - Prompt caching: write $0.15 / read $0.015; batch: $0.075 / $0.3
- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://www.morphllm.com/deepseek-api — checked 2026-12-24
  - Prompt caching: write $1.32 / read $0.044; batch: not offered or not confirmed
- DeepSeek Flash: input $0.3 / output $1.2 per 1M tokens — https://www.morphllm.com/deepseek-api — checked 2026-12-24
  - Prompt caching: write $0.3 / read $0.006; batch: not offered or not confirmed
- Qwen3.8 27B (Groq): input $0.8 / output $4 per 1M tokens — https://weshallneversurrender.com/groq-gpt-oss-price-increase/ — checked 2026-12-24
  - Prompt caching: not confirmed; batch: $0.4 / $2
- GPT-OSS 120B (Groq): input $0.33 / output $0.71 per 1M tokens — https://weshallneversurrender.com/groq-gpt-oss-price-increase/ — checked 2026-12-24
  - Prompt caching: write $0.33 / read $0.17; batch: $0.165 / $0.355
- GPT-OSS 20B (Groq): input $0.17 / output $0.36 per 1M tokens — https://weshallneversurrender.com/groq-gpt-oss-price-increase/ — checked 2026-12-24
  - Prompt caching: write $0.17 / read $0.09; batch: $0.085 / $0.18
