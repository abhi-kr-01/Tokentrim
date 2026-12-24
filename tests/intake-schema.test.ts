import { describe, expect, it } from "vitest";
import { IntakeResponseSchema } from "../src/lib/schemas/intake";

const line = {
  label: "Support bot", provider: "openai", modelId: null, requestsPerMonth: 40000,
  avgInputTokens: null, avgOutputTokens: null, taskType: "chat", quality: null,
  cachedPrefixShare: null, batchableShare: 0, inferred: ["batchableShare"],
};

describe("IntakeResponseSchema", () => {
  it("accepts a partial extraction with nulls", () => {
    expect(IntakeResponseSchema.safeParse({ lines: [line] }).success).toBe(true);
  });
  it("rejects out-of-range values", () => {
    expect(IntakeResponseSchema.safeParse({ lines: [{ ...line, batchableShare: 40 }] }).success).toBe(false);
  });
  it("rejects extra keys such as model-invented costs", () => {
    expect(IntakeResponseSchema.safeParse({ lines: [{ ...line, monthlyCost: 12 }] }).success).toBe(false);
  });
});
