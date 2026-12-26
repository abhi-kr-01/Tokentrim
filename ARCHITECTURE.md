# Architecture
```mermaid
flowchart LR
  U[Browser] -->|description| I[/api/intake/]
  I --> L[(Neon limits)]
  I --> G[Groq]
  G --> Z[Zod + catalog check] --> R[User review]
  R --> E[Cost engine in browser]
  E -->|save: workload| A[/api/reports/]
  A -->|recomputed snapshot| D[(Neon)]
  D --> P[/r/id + OG image/]
  U -->|email| S[/api/leads/] --> D
  S --> M[Resend]
```
## Data flow
1. The description goes to the server, which checks length and limits before calling Groq.
2. The reply is parsed, validated with Zod and matched against the model catalog. Unknown models become blank.
3. The user reviews the fields, with guesses marked, and confirms.
4. The deterministic engine computes results in the browser.
5. On save, the server recomputes from the workload, drops free-text labels and stores a snapshot. Emails go in a separate table that the public page never reads.

## Stack
Next.js and strict TypeScript give one codebase for the UI, server routes and preview images, and schemas are shared between them. Neon is plain Postgres, which is enough for three small tables. Tailwind keeps styling small.

## Bounded cost and latency
- Intake: 2,000 characters in, 2,000 tokens out, 10 second timeout.
- 5 AI calls per IP per day and 100 in total.
- When a cap is hit, `/api/intake` returns HTTP `429` (`rate_limited` or `spend_cap`) before calling Groq, and the UI shows a clear fallback message pointing to the manual form.
- If `AI_INTAKE_DISABLED=true` (or `1`), `GROQ_API_KEY` is missing, or Neon is unreachable, `/api/intake` fails closed with HTTP `503` (`disabled`) and never calls Groq.
- Even at paid `openai/gpt-oss-120b` rates (to be verified on Groq's official pricing page in `PRICING_SOURCES.md`), 100 calls/day with capped input and output stays far below `$5/day`. The Groq account is also on the free tier with no payment method, so it cannot be billed.
- Results need no network call.

## At 10,000 reports a day
- Raise or partition the current limit of 1,000 saved reports a day.
- Run table creation as migrations instead of on each request.
- Cache public pages and preview images, since snapshots never change.
- Move rate limiting to an in-memory store such as Redis and delete old counters.
- Queue emails with retries, and move to paid Groq and Resend plans with budget alerts.
