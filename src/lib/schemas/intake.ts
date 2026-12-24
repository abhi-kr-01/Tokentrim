import { z } from "zod";
import { WorkloadLineSchema } from "./workload";

export const MAX_INTAKE_CHARS = 2000;

export const IntakeRequestSchema = z.strictObject({
  description: z.string().trim().min(10).max(MAX_INTAKE_CHARS),
});

const fields = WorkloadLineSchema.omit({ id: true }).shape;

/** What the LLM may return: unknown values are null, guesses are listed in `inferred`. */
export const ExtractedLineSchema = z.strictObject({
  label: fields.label,
  provider: fields.provider.nullable(),
  modelId: fields.modelId.nullable(),
  requestsPerMonth: fields.requestsPerMonth.nullable(),
  avgInputTokens: fields.avgInputTokens.nullable(),
  avgOutputTokens: fields.avgOutputTokens.nullable(),
  taskType: fields.taskType.nullable(),
  quality: fields.quality.nullable(),
  cachedPrefixShare: fields.cachedPrefixShare.nullable(),
  batchableShare: fields.batchableShare.nullable(),
  inferred: z.array(WorkloadLineSchema.omit({ id: true, label: true }).keyof()),
});

export const IntakeResponseSchema = z.strictObject({
  lines: z.array(ExtractedLineSchema).min(1).max(10),
});

export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;

export type IntakeResult =
  | { ok: true; data: IntakeResponse }
  | { ok: false; reason: "disabled" | "rate_limited" | "spend_cap" | "timeout" | "invalid_output" | "upstream_error" };
