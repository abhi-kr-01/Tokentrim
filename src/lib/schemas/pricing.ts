import { z } from "zod";
import { ProviderSchema, TaskTypeSchema } from "./workload";

const usdPerMTok = z.number().nonnegative();

export const TierSchema = z.enum(["small", "mid", "frontier"]);

export const ModelSchema = z.strictObject({
  id: z.string(),
  provider: ProviderSchema,
  displayName: z.string(),
  inputUsdPerMTok: usdPerMTok,
  outputUsdPerMTok: usdPerMTok,
  /** null = the provider offers no such discount; never guess. */
  cache: z.strictObject({ writeUsdPerMTok: usdPerMTok, readUsdPerMTok: usdPerMTok, minPrefixTokens: z.number().int().nonnegative() }).nullable(),
  batch: z.strictObject({ inputUsdPerMTok: usdPerMTok, outputUsdPerMTok: usdPerMTok }).nullable(),
  /** true only if the provider documents that both discounts apply to the same tokens. */
  batchStacksWithCache: z.boolean(),
  /** A missing task type means the model is not recommended for it. */
  tiers: z.partialRecord(TaskTypeSchema, TierSchema),
  sourceUrl: z.url(),
  checkedOn: z.iso.date(),
});

export type Model = z.infer<typeof ModelSchema>;
