import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload } from "../src/lib/engine";
import { ModelSchema, type Model } from "../src/lib/schemas/pricing";
import type { WorkloadLine } from "../src/lib/schemas/workload";

// FICTIONAL prices, chosen for easy hand calculation. Not provider data.
const make = (id: string, tier: "small" | "mid" | "frontier", i: number, o: number, write: number, read: number): Model =>
  ModelSchema.parse({
    id, provider: "openai", displayName: id, inputUsdPerMTok: i, outputUsdPerMTok: o,
    cache: { writeUsdPerMTok: write, readUsdPerMTok: read, minPrefixTokens: 0 },
    batch: { inputUsdPerMTok: i / 2, outputUsdPerMTok: o / 2 },
    batchStacksWithCache: true, tiers: { chat: tier },
    sourceUrl: "https://example.com", checkedOn: "2026-12-24",
  });
const catalog = [make("big", "frontier", 10, 30, 12.5, 1), make("mid", "mid", 2, 8, 2.5, 0.2), make("small", "small", 0.2, 0.8, 0.25, 0.02)];

const line: WorkloadLine = {
  id: "a", label: "bot", provider: "openai", modelId: "big", requestsPerMonth: 1_000_000,
  avgInputTokens: 1000, avgOutputTokens: 100, taskType: "chat", quality: "good_enough",
  cachedPrefixShare: 0.5, batchableShare: 0.4,
};

describe("cost engine", () => {
  it("prices current spend from per-token rates", () => {
    expect(analyseLine(line, catalog).currentUsd).toBeCloseTo(13000);
  });
  it("applies levers in order with hand-checked values", () => {
    const r = analyseLine(line, catalog);
    expect(r.recommendedModelId).toBe("mid");
    expect(r.routedModelId).toBe("small");
    expect(r.levers.downgrade).toBeCloseTo(10200);
    expect(r.levers.routing).toBeCloseTo(756);
    expect(r.levers.caching).toBeCloseTo(573.05);
    expect(r.levers.batch).toBeCloseTo(294.19);
    expect(r.optimisedUsd).toBeCloseTo(1176.76);
  });
  it("does not double-count: levers sum exactly to the saving", () => {
    const r = analyseLine(line, catalog);
    const total = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(r.currentUsd - r.optimisedUsd);
    // Caching is valued on the replacement models, not the abandoned one (which would be 3925).
    expect(r.levers.caching).toBeLessThan(3925);
  });
  it("never moves a frontier requirement to a weaker model", () => {
    const r = analyseLine({ ...line, quality: "frontier" }, catalog);
    expect(r.recommendedModelId).toBe("big");
    expect(r.routedModelId).toBeNull();
    expect(r.optimisedUsd).toBeCloseTo(7260);
  });
  it("uses only the better discount when batch and cache do not stack", () => {
    const noStack = catalog.map((m) => ({ ...m, batchStacksWithCache: false }));
    const r = analyseLine({ ...line, quality: "frontier" }, noStack);
    expect(r.optimisedUsd).toBeCloseTo(9075 - 0.4 * (9075 - 6500));
  });
  it("invents no savings for an efficient setup", () => {
    const r = analyseWorkload({ lines: [{ ...line, modelId: "small", quality: "cheapest", cachedPrefixShare: 0, batchableShare: 0 }] }, catalog);
    expect(r.monthlySavings).toBe(0);
    expect(r.cta).toBe("efficient");
  });
  it("keeps Meterline's discount out of headline savings", () => {
    const r = analyseWorkload({ lines: [line] }, catalog);
    expect(r.cta).toBe("meterline");
    expect(r.committedExtraUsd).toBeCloseTo(r.optimisedUsd * 0.2);
  });
});
