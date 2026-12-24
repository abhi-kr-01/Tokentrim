import { ModelSchema, type Model } from "../schemas/pricing";
import { TASK_TYPES, type TaskType } from "../schemas/workload";

// [VERIFY WITH REAL DATA] See PRICING_SOURCES.md. Tiers are provisional judgment, not benchmarked.
type Tier = "small" | "mid" | "frontier";
const LIGHT: readonly TaskType[] = ["chat", "classification_extraction", "summarisation", "rag_qa"];
const tiers = (t: Tier) => Object.fromEntries((t === "small" ? LIGHT : TASK_TYPES).map((k) => [k, t]));

const make = (provider: "openai" | "anthropic", id: string, displayName: string, tier: Tier,
  input: number, output: number, write: number, read: number): Model =>
  ModelSchema.parse({
    id, provider, displayName, inputUsdPerMTok: input, outputUsdPerMTok: output,
    cache: { writeUsdPerMTok: write, readUsdPerMTok: read, minPrefixTokens: 1024 },
    batch: { inputUsdPerMTok: input / 2, outputUsdPerMTok: output / 2 },
    batchStacksWithCache: provider === "anthropic",
    tiers: tiers(tier),
    sourceUrl: provider === "anthropic" ? "https://claude.com/pricing" : "https://aistackguides.com/blog/openai-api-pricing-2026",
    checkedOn: "2026-12-24",
  });

export const CATALOG: readonly Model[] = [
  make("anthropic", "claude-opus-5-6", "Claude Opus 5.6", "frontier", 4, 20, 5, 0.2),
  make("anthropic", "claude-sonnet-5-6", "Claude Sonnet 5.6", "mid", 2, 10, 2.5, 0.1),
  make("anthropic", "claude-haiku-5-5", "Claude Haiku 5.5", "small", 0.1, 0.5, 0.125, 0.01),
  make("openai", "gpt-6.3-astra", "GPT-6.3 Astra", "frontier", 8, 40, 10, 0.4),
  make("openai", "gpt-6.2-sol", "GPT-6.2 Sol", "mid", 2, 10, 2.5, 0.1),
  make("openai", "gpt-6-luna", "GPT-6 Luna", "small", 0.1, 0.5, 0.125, 0.01),
];
