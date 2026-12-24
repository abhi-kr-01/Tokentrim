import { z } from "zod";

export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export const TASK_TYPES = ["chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic"] as const;
export const QUALITY = ["frontier", "good_enough", "cheapest"] as const;

export const ProviderSchema = z.enum(PROVIDERS);
export const TaskTypeSchema = z.enum(TASK_TYPES);
export const QualitySchema = z.enum(QUALITY);

const share = z.number().min(0).max(1);

export const WorkloadLineSchema = z.strictObject({
  id: z.string().min(1).max(40),
  label: z.string().max(80),
  provider: ProviderSchema,
  modelId: z.string().min(1).max(80),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(2_000_000),
  avgOutputTokens: z.number().int().nonnegative().max(200_000),
  taskType: TaskTypeSchema,
  quality: QualitySchema,
  cachedPrefixShare: share,
  batchableShare: share,
});

export const WorkloadSchema = z.strictObject({
  lines: z.array(WorkloadLineSchema).min(1).max(10),
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;
export type Workload = z.infer<typeof WorkloadSchema>;
export type TaskType = z.infer<typeof TaskTypeSchema>;
