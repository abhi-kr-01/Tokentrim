# Pricing sources
USD per 1M tokens. Checked via search on 2026-12-24. [VERIFY WITH REAL DATA] against each official pricing page. Not modelled: long-prompt surcharges. Assumed: 1024-token cache minimum, GPT-6 Luna cache write, OpenAI ID gpt-6.3-astra, batch not stacking with cache on OpenAI.

Missing: Google, Mistral, DeepSeek, Groq.

Anthropic: https://claude.com/pricing
- Opus 5.6: input $4 / output $20; cache write $5 / read $0.20; batch $2 / $10
- Sonnet 5.6: input $2 / output $10; cache write $2.50 / read $0.10; batch $1 / $5
- Haiku 5.5: input $0.10 / output $0.50; cache write $0.125 / read $0.01; batch $0.05 / $0.25

OpenAI (third-party copy, replace with official): https://aistackguides.com/blog/openai-api-pricing-2026
- GPT-6.3 Astra: input $8 / output $40; cache write $10 / read $0.40; batch $4 / $20
- GPT-6.2 Sol: input $2 / output $10; cache write $2.50 / read $0.10; batch $1 / $5
- GPT-6 Luna: input $0.10 / output $0.50; cache write $0.125 / read $0.01; batch $0.05 / $0.25
