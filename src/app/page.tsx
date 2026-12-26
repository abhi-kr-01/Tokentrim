"use client";
import { useEffect, useState } from "react";
import { IntakeBox } from "./intake-box";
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

const inputCls = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900";
const NUMBERS = [
  ["requestsPerMonth", "Requests per month", 1, undefined],
  ["avgInputTokens", "Input tokens per request", 1, undefined],
  ["avgOutputTokens", "Output tokens per request", 1, undefined],
  ["cachedPrefixShare", "Repeated prefix (%)", 100, 100],
  ["batchableShare", "Can wait 24h (%)", 100, 100],
] as const;

const LEVER_META = [
  ["downgrade", "Model downgrade", "bg-emerald-700"],
  ["routing", "Traffic routing", "bg-sky-700"],
  ["caching", "Prompt caching", "bg-amber-600"],
  ["batch", "Batch pricing", "bg-slate-700"],
] as const;

const TRADE_OFF: Record<string, string> = {
  frontier: "Highest capability ceiling, highest token price.",
  mid: "Balanced quality and cost; validate edge cases on your prompts.",
  small: "Lowest cost for high-volume light tasks; not recommended for code or agentic work.",
};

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
    guessed?.[id]?.includes(key) ? (
      <strong className="font-semibold text-amber-900"> (guessed, check)</strong>
    ) : null;

  const patch = (id: string, p: Partial<WorkloadLine>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)));

  const parsed = WorkloadSchema.safeParse({ lines });
  const r =
    parsed.success && !guessed && lines.every((l) => CATALOG.some((m) => m.id === l.modelId))
      ? analyseWorkload(parsed.data, CATALOG)
      : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-slate-900">
            <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-700" />
            TokenTrim
          </span>
          <span className="text-xs text-slate-600">Prices checked {PRICES_CHECKED_ON}</span>
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          See what your LLM bill should be
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-700">
          Describe your workload and compare cheaper models, caching and batch pricing. Free, with no login.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <a
            href="#intake"
            className="inline-flex items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Estimate my savings
          </a>
          <span className="text-xs text-slate-600">No login required · Deterministic cost math</span>
        </div>
      </header>

      <main id="main" className="space-y-6">
        <IntakeBox onExtract={fill} />

        <section aria-labelledby="workloads-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="workloads-heading" className="text-xl font-semibold text-slate-900">
              Your workloads
            </h2>
            <button
              type="button"
              className="rounded-lg border border-slate-900 bg-white px-4 py-1.5 text-sm font-medium text-slate-900 hover:bg-slate-100 disabled:opacity-50"
              disabled={lines.length >= 10}
              onClick={() => setLines([...lines, blank()])}
            >
              Add workload
            </button>
          </div>

          {lines.map((l, i) => (
            <fieldset key={l.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <legend className="text-base font-semibold text-slate-900">Workload {i + 1}</legend>
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="text-sm font-medium text-slate-700 underline hover:text-slate-900"
                    onClick={() => setLines(lines.filter((x) => x.id !== l.id))}
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-800">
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
                <label className="text-sm font-medium text-slate-800">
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
                <label className="text-sm font-medium text-slate-800">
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
                {NUMBERS.map(([k, label, scale, max]) => (
                  <label key={k} className="text-sm font-medium text-slate-800">
                    {label}
                    {flag(l.id, k)}
                    <input
                      className={inputCls}
                      type="number"
                      min={0}
                      max={max}
                      value={Number.isNaN(l[k]) ? "" : Math.round(l[k] * scale)}
                      onChange={(e) => patch(l.id, { [k]: e.target.valueAsNumber / scale })}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </section>

        {guessed ? (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
            <p className="text-sm font-medium text-amber-950">
              Review the extracted fields above, especially those marked <strong>guessed</strong>, before calculating.
            </p>
            <button
              type="button"
              className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              disabled={!parsed.success}
              onClick={() => review(null)}
            >
              Confirm and calculate
            </button>
          </div>
        ) : !r ? (
          <p role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
            Pick a listed model and fill in every field (percentages 0 to 100) to see your estimate.
          </p>
        ) : (
          <section
            aria-labelledby="results-heading"
            className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 id="results-heading" className="text-xl font-semibold text-slate-900">
              Estimated cost breakdown
            </h2>

            <dl className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Spend per month</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{usd(r.currentUsd)}</dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Optimised per month</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{usd(r.optimisedUsd)}</dd>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-900">Savings per year</dt>
                <dd className="mt-1 text-3xl font-bold tabular-nums text-emerald-800">{usd(r.annualSavings)}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-base font-semibold text-slate-900">Where the monthly savings come from</h3>
              <p className="mt-1 text-xs text-slate-600">
                Levers apply in order (downgrade → routing → caching → batch) so savings are never double-counted.
              </p>
              <div className="mt-3 space-y-3">
                {LEVER_META.map(([k, label, barColor]) => {
                  const v = r.lines.reduce((t, l) => t + l.levers[k], 0);
                  const pct = r.monthlySavings > 0 ? Math.min(100, (v / r.monthlySavings) * 100) : 0;
                  return (
                    <div key={k}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-800">{label}</span>
                        <span className="font-semibold tabular-nums text-slate-900">{usd(v)}/mo</span>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div aria-hidden className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {r.lines.map((x, i) => {
                const saving = x.currentUsd - x.optimisedUsd;
                return (
                  <article key={x.lineId} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        Workload {i + 1}: {name(lines[i]!.modelId)} → {name(x.recommendedModelId)}
                      </h3>
                      <span className="text-sm font-semibold tabular-nums text-emerald-800">
                        Saves {usd(saving)}/mo ({usd(x.currentUsd)} → {usd(x.optimisedUsd)})
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">
                      {x.routedModelId
                        ? `Route an assumed 30% of easy requests to ${name(x.routedModelId)} and keep the rest on ${name(x.recommendedModelId)}.`
                        : `${name(x.recommendedModelId)} is the lowest-cost eligible model that meets your quality setting.`}
                    </p>
                    <h4 className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Top 3 single-model options (est. with caching &amp; batch)
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {x.options.map((o) => (
                        <li
                          key={o.modelId}
                          className="flex flex-wrap items-baseline justify-between gap-2 rounded bg-slate-50 px-3 py-2"
                        >
                          <span>
                            <strong className="font-semibold text-slate-900">{name(o.modelId)}</strong>{" "}
                            <span className="text-xs uppercase text-slate-600">({o.tier})</span>
                            <span className="block text-xs text-slate-600 sm:ml-2 sm:inline">
                              {TRADE_OFF[o.tier]}
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900">{usd(o.monthlyUsd)}/mo</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            <div
              className={`rounded-lg p-4 text-sm ${
                r.cta === "meterline"
                  ? "border border-slate-900 bg-slate-900 text-white"
                  : r.cta === "efficient"
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-950"
                    : "border border-slate-200 bg-slate-100 text-slate-900"
              }`}
            >
              {r.cta === "meterline" ? (
                <p>
                  <strong>Talk to Meterline:</strong> capture a further{" "}
                  <span className="tabular-nums font-semibold">{usd(r.committedExtraUsd)}/mo</span> on top of these
                  savings (assuming a flat 20% committed-capacity discount off list price).
                </p>
              ) : r.cta === "efficient" ? (
                <p>
                  <strong>Already efficient:</strong> there is less than $50/mo left to save here. Leave your email
                  below if you want to hear when prices drop for your stack.
                </p>
              ) : (
                <p>
                  Meterline committed capacity could take off a further{" "}
                  <span className="tabular-nums font-semibold">{usd(r.committedExtraUsd)}/mo</span> (assuming 20% off
                  list price, shown separately from headline savings).
                </p>
              )}
            </div>

            <p className="text-xs text-slate-600">
              Assumes no caching or batching today, a 90% cache hit rate, 30% routable easy traffic for mixed tasks,
              and quality tiers documented in MODEL_TIERS.md.
            </p>

            <ShareBox key={JSON.stringify(lines)} workload={{ lines }} efficient={r.cta === "efficient"} />
          </section>
        )}

        <aside aria-label="Illustrative quote" className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Mocked social proof (not a real customer)
          </p>
          <blockquote className="mt-2 text-base italic text-slate-800">
            &ldquo;We had been sending ticket tags to our most expensive model.&rdquo;
          </blockquote>
          <p className="mt-1 text-sm text-slate-600">— Mock quote, engineering lead</p>
        </aside>

        <section aria-labelledby="faq-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 id="faq-heading" className="text-xl font-semibold text-slate-900">
            Frequently asked questions
          </h2>
          <div className="mt-4 divide-y divide-slate-200">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-3">
                <summary className="cursor-pointer list-none text-sm font-semibold text-slate-900 flex items-center justify-between gap-2">
                  <span>{item.q}</span>
                  <span aria-hidden className="text-slate-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-slate-700">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-600">
        TokenTrim · Built for Meterline (fictional company) · Estimates from official provider list prices checked{" "}
        {PRICES_CHECKED_ON}.
      </footer>
    </div>
  );
}
