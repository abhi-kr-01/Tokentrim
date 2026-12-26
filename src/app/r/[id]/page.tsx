import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandMark, HandUnderline } from "../../brand-mark";
import { LeverChart } from "../../lever-chart";
import { CATALOG } from "../../../lib/catalog";
import { getReport } from "../../../lib/db/reports";

type Props = { params: Promise<{ id: string }> };
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const name = (id: string) => CATALOG.find((m) => m.id === id)?.displayName ?? id;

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

  const pct = r.currentUsd > 0 ? Math.round((r.monthlySavings / r.currentUsd) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5 text-ink">
          <BrandMark className="h-8 w-8" />
          <span className="font-display text-lg font-semibold">TokenTrim</span>
        </Link>
        <span className="rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-ink-muted">
          Public snapshot · No private data
        </span>
      </header>

      <main id="main" className="paper-card space-y-7 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Shared estimate</p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              <span className="relative inline-block whitespace-nowrap text-savings">
                {usd(r.annualSavings)}
                <HandUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
              </span>{" "}
              a year in possible savings
            </h1>
            <p className="mt-3 text-sm text-ink-muted">
              Based on published list prices. Email, company name, and free-text labels are never included here.
            </p>
          </div>
          {pct > 0 && (
            <span className="rounded-full border border-savings/30 bg-savings-soft px-3.5 py-1 text-sm font-semibold tabular-nums text-savings">
              {pct}% lower bill
            </span>
          )}
        </div>

        <dl className="grid gap-4 sm:grid-cols-12">
          <div className="rounded-2xl border border-savings/30 bg-savings-soft p-5 sm:col-span-6">
            <dt className="text-xs font-semibold uppercase tracking-wide text-savings">Savings / year</dt>
            <dd className="mt-1.5 font-display text-4xl font-semibold leading-none tabular-nums text-savings">
              {usd(r.annualSavings)}
            </dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface-muted p-5 sm:col-span-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Today / mo</dt>
            <dd className="mt-2 font-display text-2xl font-semibold tabular-nums text-ink">{usd(r.currentUsd)}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface-muted p-5 sm:col-span-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Optimised / mo</dt>
            <dd className="mt-2 font-display text-2xl font-semibold tabular-nums text-ink">{usd(r.optimisedUsd)}</dd>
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

        <div className="space-y-3">
          <h2 className="text-base font-semibold text-ink">Workloads in this snapshot</h2>
          {r.lines.map((l) => (
            <section key={l.lineId} className="rounded-xl border border-border bg-bg/70 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-ink">
                  {name(l.modelId)} → {name(l.recommendedModelId)}
                </h3>
                <span className="rounded-full bg-savings-soft px-3 py-1 text-xs font-semibold tabular-nums text-savings">
                  {usd(l.currentUsd)} → {usd(l.optimisedUsd)}/mo
                </span>
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">
                {l.requestsPerMonth.toLocaleString("en-US")} requests/mo · {l.avgInputTokens.toLocaleString("en-US")}{" "}
                input tokens · {l.avgOutputTokens.toLocaleString("en-US")} output tokens ·{" "}
                {l.taskType.replaceAll("_", " / ")}
              </p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div>
            <p className="font-display text-lg font-semibold text-ink">Curious what your own bill looks like?</p>
            <p className="text-sm text-ink-muted">Run a free checkup in under a minute — no login required.</p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            Estimate your own bill
          </Link>
        </div>
      </main>
    </div>
  );
}
