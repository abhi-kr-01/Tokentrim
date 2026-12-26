import { ModelSchema, type Model } from "../schemas/pricing";
import { TASK_TYPES, type TaskType, type WorkloadLine } from "../schemas/workload";

// Official provider pricing checked 2026-12-26; see PRICING_SOURCES.md and MODEL_TIERS.md for caveats.
type Tier = "small" | "mid" | "frontier";
type Provider = WorkloadLine["provider"];
const LIGHT: readonly TaskType[] = ["chat", "classification_extraction", "summarisation", "rag_qa"];
const tiers = (t: Tier) => Object.fromEntries((t === "small" ? LIGHT : TASK_TYPES).map((k) => [k, t]));

export const PRICES_CHECKED_ON = "2026-12-26";

const SOURCES: Record<Provider, string> = {
  anthropic: "https://claude.com/pricing",
  openai: "https://openai.com/api/pricing/",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/getting-started/models/",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  groq: "https://console.groq.com/docs/models",
};

/** cache = [write, read] in USD per 1M tokens, or null if not offered/confirmed. */
const make = (provider: Provider, id: string, displayName: string, tier: Tier, input: number, output: number,
  cache: [number, number] | null, hasBatch = true): Model =>
  ModelSchema.parse({
    id, provider, displayName, inputUsdPerMTok: input, outputUsdPerMTok: output,
    cache: cache && { writeUsdPerMTok: cache[0], readUsdPerMTok: cache[1], minPrefixTokens: 1024 },
    batch: hasBatch ? { inputUsdPerMTok: input / 2, outputUsdPerMTok: output / 2 } : null,
    // Verified: Anthropic, OpenAI, and Google allow batch + prompt caching to stack. Groq does not; Mistral unconfirmed.
    batchStacksWithCache: provider === "anthropic" || provider === "openai" || provider === "google",
    tiers: tiers(tier), sourceUrl: SOURCES[provider], checkedOn: PRICES_CHECKED_ON,
  });

export const CATALOG: readonly Model[] = [
  // Anthropic (no separate mid-tier model between Sonnet 5.6 and Haiku 5.5; Haiku 5.5 <=100k rates used).
  make("anthropic", "claude-opus-5-6", "Claude Opus 5.6", "frontier", 4, 20, [5, 0.2]),
  make("anthropic", "claude-sonnet-5-6", "Claude Sonnet 5.6", "frontier", 2, 10, [2.5, 0.1]),
  make("anthropic", "claude-haiku-5-5", "Claude Haiku 5.5", "small", 0.1, 0.5, [0.125, 0.01]),
  // OpenAI (short-context <=272k rates; 30-min cache write multiplier shown).
  make("openai", "gpt-6.3-astra", "GPT-6.3 Astra", "frontier", 8, 40, [10, 0.4]),
  make("openai", "gpt-6.2-sol", "GPT-6.2 Sol", "mid", 2, 10, [2.5, 0.1]),
  make("openai", "gpt-6-luna", "GPT-6 Luna", "small", 0.1, 0.5, [0.125, 0.01]),
  // Google Gemini (Gemini 3.8 Flash intro rate valid through 2026-12-31; storage fees not modelled).
  make("google", "gemini-4-neon", "Gemini 4 Neon", "frontier", 3, 15, [3, 0.15]),
  make("google", "gemini-3.8-flash", "Gemini 3.8 Flash", "mid", 0.75, 3.75, [0.75, 0.075]),
  make("google", "gemini-3.5-flash-lite", "Gemini 3.5 Flash-Lite", "small", 0.3, 2.5, [0.3, 0.03]),
  // Mistral (Small 4 cached input is listed as N/A on official docs, so cache is null).
  make("mistral", "mistral-large-4", "Mistral Large 4", "mid", 0.7, 2.1, [0.7, 0.07]),
  make("mistral", "mistral-medium-3-5", "Mistral Medium 3.5", "mid", 1.5, 7.5, [1.5, 0.15]),
  make("mistral", "mistral-small-2603", "Mistral Small 4", "small", 0.15, 0.6, null),
  // DeepSeek offers two models (no 3rd tier) and no batch API; peak rates used (off-peak is 50% lower).
  make("deepseek", "deepseek-v4-pro", "DeepSeek V4 Pro", "mid", 1.32, 3.96, [1.32, 0.044], false),
  make("deepseek", "deepseek-flash", "DeepSeek Flash", "mid", 0.3, 1.2, [0.3, 0.006], false),
  // Groq (updated post-increase gpt-oss rates; preview Qwen model has no prompt caching; batch does not stack with cache).
  make("groq", "qwen/qwen3.8-27b", "Qwen3.8 27B (Groq)", "mid", 0.8, 4, null),
  make("groq", "openai/gpt-oss-120b", "GPT-OSS 120B (Groq)", "mid", 0.33, 0.71, [0.33, 0.17]),
  make("groq", "openai/gpt-oss-20b", "GPT-OSS 20B (Groq)", "small", 0.17, 0.36, [0.17, 0.09]),
];
