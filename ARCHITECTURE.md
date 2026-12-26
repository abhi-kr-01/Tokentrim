# Architecture

```mermaid
flowchart LR
  U["Browser (Next.js UI)"] -->|description text| I["POST /api/intake"]
  I --> L[("Neon: intake_usage")]
  I --> G["Groq (gpt-oss-120b)"]
  G --> Z["Zod + catalog check"]
  Z --> R["User review & edit"]
  R --> E["Deterministic cost engine"]
  E -->|POST workload| A["POST /api/reports"]
  A -->|recomputed snapshot| D[("Neon: reports")]
  D --> P["/r/[id] + dynamic OG image"]
  U -->|email + metadata| S["POST /api/leads"]
  S --> DL[("Neon: leads")]
  S --> M["Resend email API"]
```

## Data flow
1. The visitor enters a plain-English description (or skips straight to the manual form).
2. `POST /api/intake` checks feature flags, validates input length (`10–2,000` chars), enforces per-IP (`5/day`) and global (`100/day`) limits in Neon Postgres, then calls Groq.
3. The LLM JSON reply is parsed, validated strictly with Zod (`src/lib/schemas/intake.ts`), and checked against `CATALOG` (unknown models become `null`). No prices or recommendations are ever sent to or read from the LLM.
4. The browser shows the extracted fields with guessed/missing values flagged (`guessed, check`) so the user reviews and edits before clicking **Confirm and calculate**.
5. The deterministic engine (`src/lib/engine/index.ts`) runs instantly in the browser with no network call.
6. When saving a shareable link, `POST /api/reports` **recomputes** the snapshot on the server from the raw workload (never trusting client totals), drops free-text `label` fields, and stores the public snapshot in `reports`.
7. Emails and optional lead metadata go into a separate `leads` table that the public `/r/[id]` page and OG image route never read.

## Stack
- **Next.js (App Router) + strict TypeScript:** one repository covers the UI, serverless API routes, server-rendered share pages, and dynamic `ImageResponse` Open Graph previews. Zod schemas are shared between browser and server with zero drift.
- **Neon Postgres (`@neondatabase/serverless`):** plain Postgres over HTTP fits serverless functions with minimal cold-start overhead and handles three small tables (`reports`, `leads`, `intake_usage`).
- **Tailwind CSS v4:** small CSS bundle, zero runtime CSS-in-JS, and easy responsive/accessible styling.
- **Groq (`openai/gpt-oss-120b`):** fast structured JSON extraction for the single AI feature, with JSON mode and low reasoning effort.
- **Resend:** simple HTTP email API for report links.

## Bounded cost and latency
- Intake caps: `2,000` characters in, `2,000` max completion tokens out, `10s` `AbortSignal.timeout`.
- Limits stored in Neon (atomic upserts using UTC date-salted SHA-256 IP hashes): `5` AI calls per IP per day and `100` globally per day.
- **What happens when a cap is hit:** `/api/intake` returns HTTP `429` (`rate_limited` or `spend_cap`) before calling Groq, and the UI shows a clear fallback message directing the visitor to the manual form.
- **Fail-closed guard:** if `AI_INTAKE_DISABLED=true` (or `1`), `GROQ_API_KEY` is missing, or Neon is unreachable, `/api/intake` returns HTTP `503` (`disabled`) and never calls Groq.
- **Worst-case spend math:** even at paid `openai/gpt-oss-120b` rates on Groq (`$0.33` input / `$0.71` output per 1M tokens, checked `2026-12-26`), `100` calls/day capped at ~`1,500` input tokens (system prompt + max `2,000`-char user input) and `2,000` output tokens costs at most **`~$0.19/day`** — over **25× below** the `$5/day` ceiling. The Groq account is also on the free tier with no payment method attached.
- **Results latency:** zero network calls; calculations run purely in memory.

## At 10,000 reports a day
- Raise or tier the current `1,000/day` report cap in `POST /api/reports` and add pagination/TTL archival for old snapshots.
- Replace runtime `create table if not exists` calls with proper SQL migrations (e.g., Drizzle or Prisma migrations).
- Cache immutable `/r/[id]` pages and `/r/[id]/opengraph-image` responses at the CDN edge (`Cache-Control: public, immutable`), since snapshots never change.
- Move hot-path rate limiting from Postgres to Redis / Upstash with TTL expiry so counters do not write a row to Postgres on every request.
- Queue transactional emails with retries and dead-letter handling, verify a custom Resend domain, and upgrade Groq/Resend plans with billing alerts.
