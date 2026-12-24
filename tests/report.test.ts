import { describe, expect, it } from "vitest";
import { toSnapshot } from "../src/lib/db/reports";

describe("public report", () => {
  it("drops free-text labels that could identify a company", () => {
    const snapshot = toSnapshot({ lines: [{ id: "a", label: "Acme Corp bot", provider: "openai", modelId: "gpt-6.3-astra",
      requestsPerMonth: 100, avgInputTokens: 100, avgOutputTokens: 10, taskType: "chat", quality: "good_enough",
      cachedPrefixShare: 0, batchableShare: 0 }] });
    expect(JSON.stringify(snapshot)).not.toContain("Acme");
  });
});
