import { describe, expect, it } from "vitest";
import { parseIntake, runIntake } from "../src/lib/llm/intake";

const line = {
  label: "bot", provider: "openai", modelId: "made-up-model", requestsPerMonth: 100, avgInputTokens: 10,
  avgOutputTokens: 10, taskType: "chat", quality: null, cachedPrefixShare: null, batchableShare: null, inferred: [],
};

describe("LLM intake handling", () => {
  it("rejects text that is not JSON", () => {
    expect(parseIntake("Sure! Here you go")).toEqual({ ok: false, reason: "invalid_output" });
  });
  it("nulls a model that is not in the catalog", () => {
    const r = parseIntake(JSON.stringify({ lines: [line] }));
    expect(r.ok && r.data.lines[0]?.modelId).toBeNull();
  });
  it("reports a timeout so the UI can fall back", async () => {
    const slow = async () => { throw Object.assign(new Error("slow"), { name: "TimeoutError" }); };
    expect(await runIntake("a support bot", "test-key", slow)).toEqual({ ok: false, reason: "timeout" });
  });
});
