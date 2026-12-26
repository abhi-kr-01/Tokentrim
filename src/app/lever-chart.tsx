export interface LeverTotals {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
}

const LEVERS = [
  { key: "downgrade", label: "Model downgrade", pattern: "pat-solid", desc: "solid bar" },
  { key: "routing", label: "Traffic routing", pattern: "pat-stripe", desc: "striped bar" },
  { key: "caching", label: "Prompt caching", pattern: "pat-dots", desc: "dotted bar" },
  { key: "batch", label: "Batch pricing", pattern: "pat-hatch", desc: "hatched bar" },
] as const;

const fmtUsd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });

export function LeverChart({ totals, monthlySavings }: { totals: LeverTotals; monthlySavings: number }) {
  const summary =
    monthlySavings > 0
      ? `Total monthly savings of ${fmtUsd(monthlySavings)} split as: ${LEVERS.map(
          (l) => `${l.label} ${fmtUsd(totals[l.key])} (${Math.round((totals[l.key] / monthlySavings) * 100)}%)`,
        ).join(", ")}.`
      : "No monthly savings identified from these levers for your current setup.";

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-ink">Where your monthly savings come from</h3>
        <span className="text-xs text-ink-muted">Order: downgrade → routing → caching → batch</span>
      </div>
      <p className="sr-only">{summary}</p>
      <div className="mt-4 space-y-3.5" role="list" aria-label="Savings by optimization lever">
        {LEVERS.map((l) => {
          const v = totals[l.key];
          const pct = monthlySavings > 0 ? Math.min(100, (v / monthlySavings) * 100) : 0;
          const pctLabel = monthlySavings > 0 ? `${Math.round(pct)}%` : "0%";
          return (
            <div key={l.key} role="listitem">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2 font-medium text-ink">
                  <span
                    aria-hidden="true"
                    className={`inline-block h-3 w-5 shrink-0 rounded-sm border border-ink/10 ${l.pattern}`}
                  />
                  <span>{l.label}</span>
                  <span className="sr-only">({l.desc})</span>
                </span>
                <span className="tabular-nums">
                  <strong className="font-semibold text-ink">{fmtUsd(v)}/mo</strong>
                  <span className="ml-1.5 text-xs text-ink-muted">{pctLabel}</span>
                </span>
              </div>
              <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full border border-border bg-surface-muted">
                <div
                  aria-hidden="true"
                  className={`h-full rounded-full transition-all duration-300 ${l.pattern}`}
                  style={{ width: `${v > 0 ? Math.max(2, pct) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2.5 text-xs text-ink-muted">
        Each lever applies on what the previous one left, so nothing is double-counted.
      </p>
    </div>
  );
}
