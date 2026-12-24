import { z } from "zod";

export const LeadSchema = z.strictObject({
  reportId: z.uuid(),
  email: z.email().max(254),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(80).optional(),
  spendBand: z.enum(["lt_100", "100_1k", "1k_10k", "gt_10k"]).optional(),
  /** Honeypot: humans leave it empty. */
  website: z.string().max(0).optional(),
});

export type Lead = z.infer<typeof LeadSchema>;
