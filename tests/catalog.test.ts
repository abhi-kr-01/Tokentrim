import { describe, expect, it } from "vitest";
import { CATALOG, PRICES_CHECKED_ON } from "../src/lib/catalog";
import { GLOBAL_PER_DAY } from "../src/lib/llm/limits";
import { PROVIDERS } from "../src/lib/schemas/workload";

const OFFICIAL_HOSTS = new Set([
  "claude.com",
  "openai.com",
  "ai.google.dev",
  "docs.mistral.ai",
  "api-docs.deepseek.com",
  "console.groq.com",
]);

describe("catalog integrity", () => {
  it("covers all 6 required providers with official source URLs", () => {
    const present = new Set(CATALOG.map((m) => m.provider));
    for (const p of PROVIDERS) expect(present.has(p)).toBe(true);
    for (const m of CATALOG) {
      expect(OFFICIAL_HOSTS.has(new URL(m.sourceUrl).hostname)).toBe(true);
      expect(m.checkedOn).toBe(PRICES_CHECKED_ON);
    }
  });

  it("keeps worst-case daily intake spend well below $5/day", () => {
    const model = CATALOG.find((m) => m.id === "openai/gpt-oss-120b");
    expect(model).toBeDefined();
    // 100 calls/day × (1,500 input tokens + 2,000 max output tokens)
    const maxDailyUsd =
      GLOBAL_PER_DAY * ((1500 / 1e6) * model!.inputUsdPerMTok + (2000 / 1e6) * model!.outputUsdPerMTok);
    expect(maxDailyUsd).toBeLessThan(5);
  });
});
