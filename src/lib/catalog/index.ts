import { ModelSchema, type Model } from "../schemas/pricing";
import { TASK_TYPES, type TaskType, type WorkloadLine } from "../schemas/workload";

// [VERIFY WITH REAL DATA] See PRICING_SOURCES.md. Tier rules are in MODEL_TIERS.md.
type Tier = "small" | "mid" | "frontier";
type Provider = WorkloadLine["provider"];
const LIGHT: readonly TaskType[] = ["chat", "classification_extraction", "summarisation", "rag_qa"];
const tiers = (t: Tier) => Object.fromEntries((t === "small" ? LIGHT : TASK_TYPES).map((k) => [k, t]));

const SOURCES: Record<Provider, string> = {
  anthropic: "https://claude.com/pricing",
  openai: "https://aistackguides.com/blog/openai-api-pricing-2026",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://www.maximem.ai/blog/mistral-api-pricing-2026",
  deepseek: "https://www.morphllm.com/deepseek-api",
  groq: "https://weshallneversurrender.com/groq-gpt-oss-price-increase/",
};

/** cache = [write, read] in USD per 1M tokens, or null if none is confirmed. */
const make = (provider: Provider, id: string, displayName: string, tier: Tier, input: number, output: number,
  cache: [number, number] | null, hasBatch = true): Model =>
  ModelSchema.parse({
    id, provider, displayName, inputUsdPerMTok: input, outputUsdPerMTok: output,
    cache: cache && { writeUsdPerMTok: cache[0], readUsdPerMTok: cache[1], minPrefixTokens: 1024 },
    batch: hasBatch ? { inputUsdPerMTok: input / 2, outputUsdPerMTok: output / 2 } : null,
    batchStacksWithCache: provider === "anthropic",
    tiers: tiers(tier), sourceUrl: SOURCES[provider], checkedOn: "2026-12-24",
  });

export const CATALOG: readonly Model[] = [
  make("anthropic", "claude-opus-5-6", "Claude Opus 5.6", "frontier", 4, 20, [5, 0.2]),
  make("anthropic", "claude-sonnet-5-6", "Claude Sonnet 5.6", "frontier", 2, 10, [2.5, 0.1]),
  make("anthropic", "claude-haiku-5-5", "Claude Haiku 5.5", "small", 0.1, 0.5, [0.125, 0.01]),
  make("openai", "gpt-6.3-astra", "GPT-6.3 Astra", "frontier", 8, 40, [10, 0.4]),
  make("openai", "gpt-6.2-sol", "GPT-6.2 Sol", "mid", 2, 10, [2.5, 0.1]),
  make("openai", "gpt-6-luna", "GPT-6 Luna", "small", 0.1, 0.5, [0.125, 0.01]),
  { ...make("google", "gemini-4-neon", "Gemini 4 Neon", "frontier", 3, 15, null), sourceUrl: "https://benchlm.ai/google/api-pricing" },
  make("google", "gemini-3.8-flash", "Gemini 3.8 Flash", "mid", 0.75, 3.75, [0.75, 0.075]),
  make("google", "gemini-3.5-flash-lite", "Gemini 3.5 Flash-Lite", "small", 0.3, 2.5, [0.3, 0.03]),
  make("mistral", "mistral-large-4", "Mistral Large 4", "small", 0.7, 2.1, [0.7, 0.07]),
  make("mistral", "mistral-medium-3-5", "Mistral Medium 3.5", "mid", 1.5, 7.5, [1.5, 0.15]),
  make("mistral", "mistral-small-2603", "Mistral Small 4", "small", 0.15, 0.6, [0.15, 0.015]),
  // DeepSeek lists two models (no mid tier) and no batch price; peak rates used.
  make("deepseek", "deepseek-v4-pro", "DeepSeek V4 Pro", "small", 1.32, 3.96, [1.32, 0.044], false),
  make("deepseek", "deepseek-flash", "DeepSeek Flash", "mid", 0.3, 1.2, [0.3, 0.006], false),
  make("groq", "qwen/qwen3.8-27b", "Qwen3.8 27B (Groq)", "mid", 0.8, 4, null),
  make("groq", "openai/gpt-oss-120b", "GPT-OSS 120B (Groq)", "mid", 0.33, 0.71, [0.33, 0.17]),
  make("groq", "openai/gpt-oss-20b", "GPT-OSS 20B (Groq)", "small", 0.17, 0.36, [0.17, 0.09]),
];
