import { notFound } from "next/navigation";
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
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-3xl font-bold">{usd(r.annualSavings)} a year in possible savings</h1>
      <p className="mt-2">{usd(r.currentUsd)} a month now, {usd(r.optimisedUsd)} optimised. An estimate from list prices.</p>
      {r.lines.map((l) => (
        <section key={l.lineId} className="mt-4 border-t border-slate-300 pt-3">
          <h2 className="font-semibold">{name(l.modelId)} to {name(l.recommendedModelId)}</h2>
          <p>{l.requestsPerMonth.toLocaleString("en-US")} requests a month, {l.avgInputTokens} input and {l.avgOutputTokens} output tokens. {usd(l.currentUsd)} to {usd(l.optimisedUsd)}.</p>
        </section>))}
      <a className="mt-6 inline-block underline" href="/">Estimate your own bill</a>
    </main>
  );
}
