"use client";
import { useEffect, useState } from "react";
import { AnimatedUsd } from "./animated-usd";
import { BrandMark, HandUnderline } from "./brand-mark";
import { IntakeBox } from "./intake-box";
import { LeverChart } from "./lever-chart";
import { ShareBox } from "./share-box";
import type { IntakeResponse } from "../lib/schemas/intake";
import { CATALOG, PRICES_CHECKED_ON } from "../lib/catalog";
import { analyseWorkload } from "../lib/engine";
import { QUALITY, TASK_TYPES, WorkloadSchema, type WorkloadLine } from "../lib/schemas/workload";

const KEY = "tokentrim:v1";
const REVIEW = "tokentrim:review";

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });
const name = (id: string) => CATALOG.find((m) => m.id === id)?.displayName ?? id;
const INITIAL_LINE: WorkloadLine = {
  id: "default-1",
  label: "Support bot",
  provider: "openai",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40000,
  avgInputTokens: 3000,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
};
const blank = (): WorkloadLine => ({ ...INITIAL_LINE, id: crypto.randomUUID(), label: "" });

const inputCls =
  "mt-1.5 min-h-[44px] w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-ink transition-colors hover:border-border-strong";
const NUMBERS = [
  ["requestsPerMonth", "Requests per month", 1, undefined, "Total API calls in a typical 30-day month."],
  ["avgInputTokens", "Input tokens per request", 1, undefined, "Roughly 4 characters = 1 token (prompt + context)."],
  ["avgOutputTokens", "Output tokens per request", 1, undefined, "Roughly 4 characters = 1 token (model reply)."],
  ["cachedPrefixShare", "Repeated prefix (%)", 100, 100, "System prompt or shared context sent every time (0–100)."],
  ["batchableShare", "Can wait 24h (%)", 100, 100, "Share that could run as an overnight batch job (0–100)."],
] as const;

function fieldError(key: (typeof NUMBERS)[number][0], val: number): string | null {
  if (Number.isNaN(val)) return "Enter a number here.";
  if (key === "requestsPerMonth") {
    if (!Number.isInteger(val) || val <= 0) return "Use a whole number greater than 0.";
  } else if (key === "avgInputTokens") {
    if (!Number.isInteger(val) || val <= 0) return "Must be at least 1 token.";
  } else if (key === "avgOutputTokens") {
    if (!Number.isInteger(val) || val < 0) return "Use 0 or a positive whole number.";
  } else if (val < 0 || val > 1) {
    return "Enter a percentage from 0 to 100.";
  }
  return null;
}

function GuessedBadge() {
  return (
    <span className="group relative ml-1.5 inline-flex align-middle">
      <span
        tabIndex={0}
        role="note"
        aria-label="Guessed by AI — double-check this value before calculating"
        className="inline-flex cursor-help items-center rounded-full border border-warn-border bg-warn-bg px-2 py-0.5 text-[11px] font-semibold leading-none text-warn-ink"
      >
        guessed
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-48 -translate-x-1/2 rounded-lg bg-editorial-bg px-2.5 py-1.5 text-center text-[11px] font-medium leading-snug text-editorial-ink shadow-md group-focus-within:block group-hover:block"
      >
        Estimated by AI — double-check before calculating
      </span>
    </span>
  );
}

const TRADE_OFF: Record<string, string> = {
  frontier: "Highest capability ceiling, highest token price.",
  mid: "Balanced quality and cost; validate edge cases on your prompts.",
  small: "Lowest cost for high-volume light tasks; not recommended for code or agentic work.",
};

const TIER_BADGE: Record<string, string> = {
  frontier: "bg-accent-soft text-accent border-accent/25",
  mid: "bg-support-soft text-support border-support/25",
  small: "bg-savings-soft text-savings border-savings/25",
};

const HOW_IT_WORKS = [
  { n: "1", title: "Tell us what you run", body: "Write it in plain English, or fill in the editable fields by hand." },
  { n: "2", title: "Check any guesses", body: "Anything the AI inferred is flagged clearly so you stay in control." },
  { n: "3", title: "See honest savings", body: "Deterministic math shows each lever separately, ready to screenshot or share." },
] as const;

const FAQ = [
  {
    q: "Is my data stored?",
    a: "Form values stay in your browser. A report is stored only when you save it, without labels, and anyone with its link can read it. Your email is stored only if you submit it. AI intake text is sent to Groq and is not saved by us. IP addresses are hashed for rate limits.",
  },
  {
    q: "How accurate is this?",
    a: "It is an estimate from list prices and stated assumptions. It assumes you do not cache or batch today. Test quality on your own prompts before switching.",
  },
  {
    q: "Which providers are covered?",
    a: "OpenAI, Anthropic, Google, Mistral, DeepSeek and open-weight models on Groq.",
  },
  {
    q: "Is it free?",
    a: "Yes. Meterline sells discounted capacity, and its discount is shown separately from your savings.",
  },
  {
    q: "Do I need the AI box?",
    a: "No. The manual form does everything.",
  },
] as const;

export default function Page() {
  const [lines, setLines] = useState<WorkloadLine[]>([INITIAL_LINE]);
  const [hydrated, setHydrated] = useState(false);
  const [guessed, setGuessed] = useState<Record<string, string[]> | null>(null);

  useEffect(() => {
    try {
      setGuessed(JSON.parse(localStorage.getItem(REVIEW) ?? "null"));
    } catch {
      /* ignore */
    }
    try {
      const saved = WorkloadSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? ""));
      if (saved.success) setLines(saved.data.lines);
    } catch {
      /* first visit or blocked storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !lines.length) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ lines }));
    } catch {
      /* ignore */
    }
  }, [lines, hydrated]);

  const review = (g: Record<string, string[]> | null) => {
    setGuessed(g);
    try {
      localStorage.setItem(REVIEW, JSON.stringify(g));
    } catch {
      /* ignore */
    }
  };

  const fill = (found: IntakeResponse["lines"]) => {
    const flags: Record<string, string[]> = {};
    setLines(
      found.map(({ inferred, ...f }) => {
        const base = blank();
        const known = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== null));
        const missing = Object.entries(f)
          .filter(([, v]) => v === null)
          .map(([k]) => k);
        flags[base.id] = [...inferred, ...missing];
        return { ...base, ...known };
      }),
    );
    review(flags);
  };

  const flag = (id: string, key: string) =>
    guessed?.[id]?.includes(key) ? <GuessedBadge /> : null;
  const guessedCount = guessed ? Object.values(guessed).reduce((t, arr) => t + arr.length, 0) : 0;

  const patch = (id: string, p: Partial<WorkloadLine>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)));

  const parsed = WorkloadSchema.safeParse({ lines });
  const r =
    parsed.success && !guessed && lines.every((l) => CATALOG.some((m) => m.id === l.modelId))
      ? analyseWorkload(parsed.data, CATALOG)
      : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-10 sm:mb-12">
        <nav aria-label="Primary" className="flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="inline-flex min-h-[44px] items-center gap-2.5 text-base font-bold tracking-tight text-ink">
            <BrandMark className="h-8 w-8" />
            <span className="font-display text-lg font-semibold">TokenTrim</span>
          </a>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-ink-muted">
              Prices checked {PRICES_CHECKED_ON}
            </span>
          </div>
        </nav>

        <div className="mt-10 max-w-3xl sm:mt-14">
          <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            See what your LLM bill{" "}
            <span className="relative inline-block whitespace-nowrap">
              should
              <HandUnderline className="absolute -bottom-1.5 left-0 h-3 w-full" />
            </span>{" "}
            be
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            Describe your workload and compare cheaper models, caching and batch pricing. Free, with no login.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#intake"
              className="inline-flex min-h-[48px] items-center rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-ink shadow-sm transition-all hover:bg-accent-hover"
            >
              Estimate my savings
            </a>
            <span className="text-sm text-ink-muted">No login · Deterministic math</span>
          </div>
        </div>

        <ol className="mt-10 grid gap-4 border-y border-border py-6 sm:grid-cols-3 sm:gap-6">
          {HOW_IT_WORKS.map((step) => (
            <li key={step.n} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted font-display text-sm font-semibold text-accent">
                {step.n}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{step.title}</p>
                <p className="mt-0.5 text-sm leading-snug text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </header>

      <main id="main" className="space-y-8">
        <IntakeBox onExtract={fill} />

        <section aria-labelledby="workloads-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="workloads-heading" className="font-display text-2xl font-semibold text-ink">
              Your workloads
            </h2>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted disabled:opacity-50"
              disabled={lines.length >= 10}
              onClick={() => setLines([...lines, blank()])}
            >
              + Add workload
            </button>
          </div>

          {lines.map((l, i) => (
            <fieldset key={l.id} className="paper-card min-w-0 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                <legend className="text-base font-semibold text-ink">Workload {i + 1}</legend>
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-ink-muted underline hover:text-ink"
                    onClick={() => setLines(lines.filter((x) => x.id !== l.id))}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-ink">
                  Model{flag(l.id, "modelId")}
                  <select
                    className={inputCls}
                    value={l.modelId}
                    onChange={(e) => {
                      const m = CATALOG.find((x) => x.id === e.target.value);
                      if (m) patch(l.id, { modelId: m.id, provider: m.provider });
                    }}
                  >
                    {CATALOG.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.displayName}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium text-ink">
                  Task{flag(l.id, "taskType")}
                  <select
                    className={inputCls}
                    value={l.taskType}
                    onChange={(e) => patch(l.id, { taskType: e.target.value as WorkloadLine["taskType"] })}
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t.replaceAll("_", " / ")}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium text-ink">
                  Quality needed{flag(l.id, "quality")}
                  <select
                    className={inputCls}
                    value={l.quality}
                    onChange={(e) => patch(l.id, { quality: e.target.value as WorkloadLine["quality"] })}
                  >
                    {QUALITY.map((q) => (
                      <option key={q} value={q}>
                        {
                          {
                            frontier: "Must stay frontier",
                            good_enough: "Good enough is fine",
                            cheapest: "Cheapest that works",
                          }[q]
                        }
                      </option>
                    ))}
                  </select>
                </label>
                {NUMBERS.map(([k, label, scale, max, hint]) => {
                  const err = fieldError(k, l[k]);
                  const inputId = `${l.id}-${k}`;
                  const hintId = `${l.id}-${k}-hint`;
                  const errId = `${l.id}-${k}-err`;
                  return (
                    <div key={k} className="min-w-0">
                      <label htmlFor={inputId} className="block text-sm font-medium text-ink">
                        {label}
                        {flag(l.id, k)}
                      </label>
                      <input
                        id={inputId}
                        className={`${inputCls} ${err ? "border-accent ring-1 ring-accent/30" : ""}`}
                        type="number"
                        min={0}
                        max={max}
                        aria-invalid={err ? true : undefined}
                        aria-describedby={err ? `${hintId} ${errId}` : hintId}
                        value={Number.isNaN(l[k]) ? "" : Math.round(l[k] * scale)}
                        onChange={(e) => patch(l.id, { [k]: e.target.valueAsNumber / scale })}
                      />
                      <p id={hintId} className="mt-1 text-xs leading-snug text-ink-muted">
                        {hint}
                      </p>
                      {err && (
                        <p id={errId} role="alert" className="mt-1 text-xs font-semibold text-accent">
                          {err}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </section>

        {guessed ? (
          <div className="rounded-2xl border border-warn-border bg-warn-bg p-5 sm:p-6">
            <p className="text-sm font-semibold text-warn-ink">
              {guessedCount > 0
                ? `Quick check: we marked ${guessedCount} ${guessedCount === 1 ? "field" : "fields"} as guessed above.`
                : "Quick check: review the extracted fields above."}
            </p>
            <p className="mt-1 text-sm text-warn-ink/90">
              Edit anything that looks off — once you confirm, we&apos;ll calculate your exact estimate.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
                disabled={!parsed.success}
                onClick={() => review(null)}
              >
                Looks good, show my savings
              </button>
              {!parsed.success && (
                <span className="text-xs font-medium text-warn-ink">
                  Fix any highlighted fields above to continue.
                </span>
              )}
            </div>
          </div>
        ) : !r ? (
          <p role="status" className="paper-card rounded-2xl p-5 text-sm text-ink-muted">
            Pick a model and enter valid numbers (0–100% for shares) and we&apos;ll crunch it right away.
          </p>
        ) : (
          <section
            aria-labelledby="results-heading"
            className="paper-card animate-rise space-y-7 rounded-2xl p-5 sm:p-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">Your estimate</p>
                <h2 id="results-heading" className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Here&apos;s what you could save
                </h2>
              </div>
              {r.currentUsd > 0 && r.monthlySavings > 0 && (
                <span className="rounded-full border border-savings/30 bg-savings-soft px-3.5 py-1 text-sm font-semibold tabular-nums text-savings">
                  {Math.round((r.monthlySavings / r.currentUsd) * 100)}% lower bill
                </span>
              )}
            </div>

            <dl className="grid gap-4 sm:grid-cols-12">
              <div className="rounded-2xl border border-savings/30 bg-savings-soft p-5 sm:col-span-6">
                <dt className="text-xs font-semibold uppercase tracking-wide text-savings">Savings per year</dt>
                <dd className="mt-1.5">
                  <span className="block font-display text-4xl font-semibold leading-none tracking-tight tabular-nums text-savings sm:text-5xl">
                    <AnimatedUsd value={r.annualSavings} />
                  </span>
                  <span className="mt-2 block text-sm tabular-nums text-ink-muted">
                    About <strong className="font-semibold text-ink">{usd(r.monthlySavings)}/mo</strong> from your own
                    optimisations
                  </span>
                </dd>
              </div>
              <div className="rounded-2xl border border-border bg-surface-muted p-5 sm:col-span-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Today / mo</dt>
                <dd className="mt-2">
                  <span className="block font-display text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
                    {usd(r.currentUsd)}
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted">At list prices</span>
                </dd>
              </div>
              <div className="rounded-2xl border border-border bg-surface-muted p-5 sm:col-span-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Optimised / mo</dt>
                <dd className="mt-2">
                  <span className="block font-display text-2xl font-semibold tabular-nums text-ink sm:text-3xl">
                    {usd(r.optimisedUsd)}
                  </span>
                  <span className="mt-1 block text-xs text-ink-muted">Before Meterline</span>
                </dd>
              </div>
            </dl>

            <LeverChart
              totals={{
                downgrade: r.lines.reduce((t, l) => t + l.levers.downgrade, 0),
                routing: r.lines.reduce((t, l) => t + l.levers.routing, 0),
                caching: r.lines.reduce((t, l) => t + l.levers.caching, 0),
                batch: r.lines.reduce((t, l) => t + l.levers.batch, 0),
              }}
              monthlySavings={r.monthlySavings}
            />

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-ink">Line-by-line breakdown</h3>
              {r.lines.map((x, i) => {
                const saving = x.currentUsd - x.optimisedUsd;
                return (
                  <article key={x.lineId} className="rounded-2xl border border-border bg-bg/70 p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-lg font-semibold text-ink">
                        Workload {i + 1}: {name(lines[i]!.modelId)} → {name(x.recommendedModelId)}
                      </h4>
                      <span className="rounded-full bg-savings-soft px-3 py-1 text-xs font-semibold tabular-nums text-savings">
                        Saves {usd(saving)}/mo ({usd(x.currentUsd)} → {usd(x.optimisedUsd)})
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {x.routedModelId
                        ? `Route an assumed 30% of easy requests to ${name(x.routedModelId)} and keep the rest on ${name(x.recommendedModelId)}.`
                        : saving > 0
                          ? `${name(x.recommendedModelId)} is the lowest-cost eligible model that meets your quality bar.`
                          : `You're already on the lowest-cost eligible model for this quality bar.`}
                    </p>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Top 3 single-model options (est. with caching &amp; batch)
                    </p>
                    <ul className="mt-2 grid gap-2">
                      {x.options.map((o, idx) => (
                        <li
                          key={o.modelId}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${
                            idx === 0 ? "border-savings/35 bg-savings-soft/45" : "border-border bg-surface"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <strong className="font-semibold text-ink">{name(o.modelId)}</strong>
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                                  TIER_BADGE[o.tier] ?? "border-border bg-surface-muted text-ink-muted"
                                }`}
                              >
                                {o.tier}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-ink-muted">{TRADE_OFF[o.tier]}</p>
                          </div>
                          <span className="shrink-0 font-semibold tabular-nums text-ink">{usd(o.monthlyUsd)}/mo</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            <div
              className={`rounded-2xl p-5 text-sm leading-relaxed ${
                r.cta === "meterline"
                  ? "border border-border-strong/30 bg-editorial-bg text-editorial-ink"
                  : r.cta === "efficient"
                    ? "border border-savings/35 bg-savings-soft text-ink"
                    : "border border-border bg-surface-muted text-ink"
              }`}
            >
              {r.cta === "meterline" ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-editorial-muted">
                      Over $1,000/month in savings
                    </p>
                    <p className="mt-1 font-display text-xl font-semibold text-editorial-ink">
                      Talk to Meterline for an extra{" "}
                      <span className="tabular-nums text-[#65c49b]">{usd(r.committedExtraUsd)}/mo</span>
                    </p>
                    <p className="mt-1 text-xs text-editorial-muted">
                      Assumes a flat 20% committed-capacity discount off list price — kept separate from your headline
                      savings above.
                    </p>
                  </div>
                  <a
                    href="#share-heading"
                    className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    Save &amp; request a call
                  </a>
                </div>
              ) : r.cta === "efficient" ? (
                <p>
                  <strong className="font-semibold text-savings">Nice work — your setup is already lean.</strong>{" "}
                  There&apos;s less than $50/month left to trim right now. Leave your email below and we&apos;ll only
                  reach out when prices drop for your stack.
                </p>
              ) : (
                <p>
                  Meterline committed capacity could take off a further{" "}
                  <strong className="font-semibold tabular-nums text-ink">{usd(r.committedExtraUsd)}/mo</strong>{" "}
                  (assuming a flat 20% off list price, shown separately from your headline savings).
                </p>
              )}
            </div>

            <p className="text-xs text-ink-muted">
              Assumes no caching or batching today, a 90% cache hit rate, 30% routable easy traffic for mixed tasks,
              and quality tiers documented in MODEL_TIERS.md.
            </p>

            <ShareBox key={JSON.stringify(lines)} workload={{ lines }} efficient={r.cta === "efficient"} />
          </section>
        )}

        <aside
          aria-label="Mocked quote"
          className="rounded-2xl border border-dashed border-border-strong bg-surface-muted/70 px-6 py-5"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Mocked social proof — illustrative example, not a real customer
          </p>
          <blockquote className="mt-2 font-display text-lg leading-snug text-ink sm:text-xl">
            &ldquo;We had been sending ticket tags to our most expensive model.&rdquo;
          </blockquote>
          <p className="mt-1.5 text-sm text-ink-muted">— Mock quote, engineering lead</p>
        </aside>

        <section aria-labelledby="faq-heading" className="paper-card rounded-2xl p-5 sm:p-7">
          <h2 id="faq-heading" className="font-display text-2xl font-semibold text-ink">
            Questions people ask
          </h2>
          <div className="mt-4 divide-y divide-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-3.5">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink sm:text-base">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-base text-ink-muted transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-1.5 max-w-2xl pb-1 text-sm leading-relaxed text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <BrandMark className="h-5 w-5" />
          TokenTrim
        </span>
        <span>Built for Meterline (fictional company) · Official list prices checked {PRICES_CHECKED_ON}.</span>
      </footer>
    </div>
  );
}
