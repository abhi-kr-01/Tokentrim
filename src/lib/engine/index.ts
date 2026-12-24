import type { Model } from "../schemas/pricing";
import type { TaskType, Workload, WorkloadLine } from "../schemas/workload";

/** Meterline assumptions. Shown to users; none are provider facts. */
export const ASSUMPTIONS = {
  cacheHitRate: 0.9, // remaining 10% of prefix tokens pay the write price
  routedShare: 0.3, // share of requests treated as "easy"
  committedDiscount: 0.2,
} as const;

/** Mixed-difficulty tasks, where splitting traffic is plausible. */
const ROUTABLE: readonly TaskType[] = ["chat", "rag_qa", "agentic"];
const RANK = { small: 0, mid: 1, frontier: 2 } as const;
const REQUIRED = { cheapest: 0, good_enough: 1, frontier: 2 } as const;

interface Stages { list: number; cached: number; batched: number }

function price(model: Model, line: WorkloadLine): Stages {
  const inM = (line.requestsPerMonth * line.avgInputTokens) / 1e6;
  const outM = (line.requestsPerMonth * line.avgOutputTokens) / 1e6;
  const input = inM * model.inputUsdPerMTok;
  const output = outM * model.outputUsdPerMTok;
  const list = input + output;

  let cachedInput = input;
  const c = model.cache;
  if (c && line.avgInputTokens * line.cachedPrefixShare >= c.minPrefixTokens) {
    const blended = ASSUMPTIONS.cacheHitRate * c.readUsdPerMTok + (1 - ASSUMPTIONS.cacheHitRate) * c.writeUsdPerMTok;
    cachedInput = Math.min(input, input + inM * line.cachedPrefixShare * (blended - model.inputUsdPerMTok));
  }
  const cached = cachedInput + output;

  let perBatch = cached; // cost if ALL traffic took the cheapest batch-eligible path
  const b = model.batch;
  if (b) {
    const stacked =
      cachedInput * (model.inputUsdPerMTok ? b.inputUsdPerMTok / model.inputUsdPerMTok : 1) +
      output * (model.outputUsdPerMTok ? b.outputUsdPerMTok / model.outputUsdPerMTok : 1);
    const unstacked = inM * b.inputUsdPerMTok + outM * b.outputUsdPerMTok;
    perBatch = Math.min(cached, model.batchStacksWithCache ? stacked : unstacked);
  }
  return { list, cached, batched: cached - line.batchableShare * (cached - perBatch) };
}

const mix = (a: Stages, b: Stages, share: number): Stages => ({
  list: (1 - share) * a.list + share * b.list,
  cached: (1 - share) * a.cached + share * b.cached,
  batched: (1 - share) * a.batched + share * b.batched,
});

/** Lever order: downgrade -> routing -> caching -> batch -> committed. */
export function analyseLine(line: WorkloadLine, catalog: readonly Model[]) {
  const current = catalog.find((m) => m.id === line.modelId && m.provider === line.provider);
  if (!current) throw new Error(`Unknown model: ${line.provider}/${line.modelId}`);
  const now = price(current, line);

  const eligible = catalog
    .filter((m) => {
      const tier = m.tiers[line.taskType];
      return tier !== undefined && RANK[tier] >= REQUIRED[line.quality];
    })
    .map((model) => ({ model, tier: model.tiers[line.taskType]!, cost: price(model, line) }))
    .sort((a, b) => a.cost.batched - b.cost.batched);

  // Never "downgrade" to something with a higher list price or a higher optimised cost.
  const pick = eligible.find((e) => e.cost.list <= now.list && e.cost.batched <= now.batched);
  const primary = pick?.model ?? current;
  const base = pick?.cost ?? now;

  let final = base;
  let routedTo: Model | null = null;
  if (line.quality === "good_enough" && ROUTABLE.includes(line.taskType)) {
    for (const small of catalog.filter((m) => m.tiers[line.taskType] === "small" && m.id !== primary.id)) {
      const candidate = mix(base, price(small, line), ASSUMPTIONS.routedShare);
      if (candidate.list <= base.list && candidate.batched < final.batched) {
        final = candidate;
        routedTo = small;
      }
    }
  }

  const committed = final.batched * ASSUMPTIONS.committedDiscount;
  return {
    lineId: line.id,
    currentUsd: now.list,
    recommendedModelId: primary.id,
    routedModelId: routedTo?.id ?? null,
    levers: {
      downgrade: now.list - base.list,
      routing: base.list - final.list,
      caching: final.list - final.cached,
      batch: final.cached - final.batched,
    },
    optimisedUsd: final.batched,
    committedExtraUsd: committed,
    withMeterlineUsd: final.batched - committed,
    options: eligible.slice(0, 3).map((e) => ({ modelId: e.model.id, tier: e.tier, monthlyUsd: e.cost.batched })),
  };
}

export function analyseWorkload(workload: Workload, catalog: readonly Model[]) {
  const lines = workload.lines.map((l) => analyseLine(l, catalog));
  const sum = (f: (l: (typeof lines)[number]) => number) => lines.reduce((t, l) => t + f(l), 0);
  const currentUsd = sum((l) => l.currentUsd);
  const optimisedUsd = sum((l) => l.optimisedUsd);
  const monthlySavings = currentUsd - optimisedUsd; // self-serve; excludes Meterline's discount
  return {
    lines,
    currentUsd,
    optimisedUsd,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    committedExtraUsd: sum((l) => l.committedExtraUsd),
    cta: monthlySavings > 1000 ? "meterline" : monthlySavings < 50 ? "efficient" : "standard",
  } as const;
}
