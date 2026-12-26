import { notFound } from "next/navigation";
import { CATALOG } from "../../../lib/catalog";
import { getReport } from "../../../lib/db/reports";

type Props = { params: Promise<{ id: string }> };
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const name = (id: string) => CATALOG.find((m) => m.id === id)?.displayName ?? id;

const LEVER_META = [
  ["downgrade", "Model downgrade", "bg-emerald-700"],
  ["routing", "Traffic routing", "bg-sky-700"],
  ["caching", "Prompt caching", "bg-amber-600"],
  ["batch", "Batch pricing", "bg-slate-700"],
] as const;

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const r = await getReport(id);
  const title = r ? `${usd(r.annualSavings)} a year in possible LLM savings` : "Report not found";
  const description = r
    ? `Estimated spend ${usd(r.currentUsd)}/mo down to ${usd(r.optimisedUsd)}/mo from list prices, caching and batch pricing.`
    : "This TokenTrim report could not be found.";
  return {
    title,
    description,
    openGraph: { title, description, type: "article" as const, url: `/r/${id}` },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}

export default async function Report({ params }: Props) {
  const r = await getReport((await params).id);
  if (!r) notFound();

  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
          <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-emerald-700" />
          TokenTrim shared report
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {usd(r.annualSavings)} a year in possible savings
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Public snapshot — email, company name, and free-text labels are stripped.
        </p>

        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Current / mo</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{usd(r.currentUsd)}</dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">Optimised / mo</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{usd(r.optimisedUsd)}</dd>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-emerald-900">Savings / yr</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-emerald-800">{usd(r.annualSavings)}</dd>
          </div>
        </dl>

        <div className="mt-6 space-y-2">
          <h2 className="text-base font-semibold text-slate-900">Monthly savings by lever</h2>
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

        <div className="mt-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Workloads</h2>
          {r.lines.map((l) => (
            <section key={l.lineId} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  {name(l.modelId)} → {name(l.recommendedModelId)}
                </h3>
                <span className="text-sm font-semibold tabular-nums text-emerald-800">
                  {usd(l.currentUsd)} → {usd(l.optimisedUsd)}/mo
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-700">
                {l.requestsPerMonth.toLocaleString("en-US")} requests/mo · {l.avgInputTokens.toLocaleString("en-US")}{" "}
                input tokens · {l.avgOutputTokens.toLocaleString("en-US")} output tokens ·{" "}
                {l.taskType.replaceAll("_", " / ")}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <p className="text-sm text-slate-700">Want to run your own LLM workload?</p>
          <a
            href="/"
            className="inline-flex items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Estimate your own bill
          </a>
        </div>
      </div>
    </main>
  );
}
