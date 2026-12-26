"use client";
import { useEffect, useState } from "react";
import { IntakeBox } from "./intake-box";
import { ShareBox } from "./share-box";
import type { IntakeResponse } from "../lib/schemas/intake";
import { CATALOG, PRICES_CHECKED_ON } from "../lib/catalog";
import { analyseWorkload } from "../lib/engine";
import { QUALITY, TASK_TYPES, WorkloadSchema, type WorkloadLine } from "../lib/schemas/workload";

const KEY = "tokentrim:v1";
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });
const name = (id: string) => CATALOG.find((m) => m.id === id)?.displayName ?? id;
const blank = (): WorkloadLine => ({
  id: crypto.randomUUID(), label: "", provider: "openai", modelId: "gpt-6.3-astra", requestsPerMonth: 40000,
  avgInputTokens: 3000, avgOutputTokens: 400, taskType: "chat", quality: "good_enough", cachedPrefixShare: 0.6, batchableShare: 0,
});
const REVIEW = "tokentrim:review";
const field = "mt-1 w-full rounded border border-slate-400 bg-white p-2";
const NUMBERS = [["requestsPerMonth", "Requests per month", 1, undefined], ["avgInputTokens", "Input tokens per request", 1, undefined],
  ["avgOutputTokens", "Output tokens per request", 1, undefined], ["cachedPrefixShare", "Repeated prefix (%)", 100, 100], ["batchableShare", "Can wait 24h (%)", 100, 100]] as const;

export default function Page() {
  const [lines, setLines] = useState<WorkloadLine[]>([]);
  const [guessed, setGuessed] = useState<Record<string, string[]> | null>(null);
  useEffect(() => {
    try { setGuessed(JSON.parse(localStorage.getItem(REVIEW) ?? "null")); } catch { /* ignore */ }
    try {
      const saved = WorkloadSchema.safeParse(JSON.parse(localStorage.getItem(KEY) ?? ""));
      if (saved.success) return setLines(saved.data.lines);
    } catch { /* first visit or blocked storage */ }
    setLines([blank()]);
  }, []);
  useEffect(() => {
    if (lines.length) try { localStorage.setItem(KEY, JSON.stringify({ lines })); } catch { /* ignore */ }
  }, [lines]);

  const review = (g: Record<string, string[]> | null) => {
    setGuessed(g);
    try { localStorage.setItem(REVIEW, JSON.stringify(g)); } catch { /* ignore */ }
  };
  const fill = (found: IntakeResponse["lines"]) => {
    const flags: Record<string, string[]> = {};
    setLines(found.map(({ inferred, ...f }) => {
      const base = blank();
      const known = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== null));
      const missing = Object.entries(f).filter(([, v]) => v === null).map(([k]) => k);
      flags[base.id] = [...inferred, ...missing];
      return { ...base, ...known };
    }));
    review(flags);
  };
  const flag = (id: string, key: string) => guessed?.[id]?.includes(key)
    ? <strong className="text-amber-800"> (guessed, please check)</strong> : null;
  const patch = (id: string, p: Partial<WorkloadLine>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)));
  const parsed = WorkloadSchema.safeParse({ lines });
  const r = parsed.success && !guessed && lines.every((l) => CATALOG.some((m) => m.id === l.modelId)) ? analyseWorkload(parsed.data, CATALOG) : null;
  const levers = (["downgrade", "routing", "caching", "batch"] as const).map((k) => [k, r?.lines.reduce((t, l) => t + l.levers[k], 0) ?? 0] as const);

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-3xl font-bold">What should your LLM bill be?</h1>
      <p className="mt-2 text-slate-700">Estimates from list prices. Prices checked {PRICES_CHECKED_ON}.</p>

      <IntakeBox onExtract={fill} />

      {lines.map((l, i) => (
        <fieldset key={l.id} className="mt-6 grid gap-3 border-t-2 border-slate-900 pt-3 sm:grid-cols-2">
          <legend className="pr-2 font-semibold">Workload {i + 1}</legend>
          <label>Model{flag(l.id, "modelId")}
            <select className={field} value={l.modelId} onChange={(e) => {
              const m = CATALOG.find((x) => x.id === e.target.value);
              if (m) patch(l.id, { modelId: m.id, provider: m.provider });
            }}>{CATALOG.map((m) => <option key={m.id} value={m.id}>{m.displayName}</option>)}</select>
          </label>
          <label>Task{flag(l.id, "taskType")}
            <select className={field} value={l.taskType} onChange={(e) => patch(l.id, { taskType: e.target.value as WorkloadLine["taskType"] })}>
              {TASK_TYPES.map((t) => <option key={t} value={t}>{t.replace("_", " / ")}</option>)}</select>
          </label>
          <label>Quality needed{flag(l.id, "quality")}
            <select className={field} value={l.quality} onChange={(e) => patch(l.id, { quality: e.target.value as WorkloadLine["quality"] })}>
              {QUALITY.map((q) => <option key={q} value={q}>{{ frontier: "Must stay frontier", good_enough: "Good enough is fine", cheapest: "Cheapest that works" }[q]}</option>)}</select>
          </label>
          {NUMBERS.map(([k, label, scale, max]) => (
            <label key={k}>{label}{flag(l.id, k)}
              <input className={field} type="number" min={0} max={max} value={Number.isNaN(l[k]) ? "" : Math.round(l[k] * scale)}
                onChange={(e) => patch(l.id, { [k]: e.target.valueAsNumber / scale })} />
            </label>
          ))}
          {lines.length > 1 && <button type="button" className="self-end justify-self-start underline" onClick={() => setLines(lines.filter((x) => x.id !== l.id))}>Remove workload</button>}
        </fieldset>
      ))}
      <button type="button" className="mt-4 rounded border border-slate-900 px-4 py-2" disabled={lines.length >= 10} onClick={() => setLines([...lines, blank()])}>Add workload</button>

      {guessed ? (
        <div className="mt-6">
          <p>Check the values above, especially the guessed ones.</p>
          <button type="button" className="mt-2 rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60" disabled={!parsed.success} onClick={() => review(null)}>Confirm and calculate</button>
        </div>
      ) : !r ? <p role="status" className="mt-6">Pick a listed model and fill in every field (percentages 0 to 100) to see your estimate.</p> : (
        <section aria-label="Results" className="mt-8">
          <dl className="grid gap-4 sm:grid-cols-3">
            {([["Spend per month", r.currentUsd], ["Optimised per month", r.optimisedUsd], ["Savings per year", r.annualSavings]] as const).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd className="text-4xl font-bold tabular-nums">{usd(v)}</dd></div>))}
          </dl>
          <h2 className="mt-6 text-xl font-semibold">Where the monthly savings come from</h2>
          {levers.map(([k, v]) => (
            <div key={k} className="mt-2"><div className="flex justify-between capitalize"><span>{k}</span><span>{usd(v)}</span></div>
              <div aria-hidden className="h-3 bg-emerald-700" style={{ width: `${r.monthlySavings ? (v / r.monthlySavings) * 100 : 0}%` }} /></div>))}
          {r.lines.map((x, i) => (
            <article key={x.lineId} className="mt-6 border-t border-slate-300 pt-3">
              <h3 className="font-semibold">Workload {i + 1}: {name(lines[i]!.modelId)} at {usd(x.currentUsd)} to {name(x.recommendedModelId)} at {usd(x.optimisedUsd)}</h3>
              <p>{x.routedModelId ? `Send an assumed 30% of easy requests to ${name(x.routedModelId)} and the rest to ${name(x.recommendedModelId)}.` : `${name(x.recommendedModelId)} is the lowest-cost option here that meets your quality setting.`}</p>
              <ul className="mt-1 list-disc pl-5">{x.options.map((o) => <li key={o.modelId}>{name(o.modelId)}: {usd(o.monthlyUsd)} per month, {o.tier} tier</li>)}</ul>
            </article>))}
          <p className="mt-6 rounded bg-slate-100 p-4">
            {r.cta === "meterline" ? <strong>Talk to Meterline: a further {usd(r.committedExtraUsd)} a month, assuming 20% off list price.</strong>
              : r.cta === "efficient" ? "Your setup is already efficient. There is little to save here."
              : `Meterline could take off a further ${usd(r.committedExtraUsd)} a month, assuming 20% off list price.`}
          </p>
          <p className="mt-2 text-sm text-slate-600">Assumes no caching or batching today, a 90% cache hit rate, and provisional quality tiers.</p>
          <ShareBox key={JSON.stringify(lines)} workload={{ lines }} efficient={r.cta === "efficient"} />
        </section>)}
    </main>
  );
}
