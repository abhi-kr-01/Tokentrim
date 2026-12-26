import { describe, expect, it } from "vitest";
import { dailyIpKey } from "../src/lib/llm/limits";
import { runIntake } from "../src/lib/llm/intake";
import { LeadSchema } from "../src/lib/schemas/lead";

describe("safety checks", () => {
  it("hashes IP keys consistently per UTC calendar day without storing raw IP", () => {
    const day1 = new Date("2026-12-26T00:05:00Z");
    const day1Later = new Date("2026-12-26T23:55:00Z");
    const day2 = new Date("2026-12-27T00:05:00Z");
    const k1 = dailyIpKey("203.0.113.7", day1);
    expect(k1).toBe(dailyIpKey("203.0.113.7", day1Later));
    expect(k1).not.toBe(dailyIpKey("203.0.113.7", day2));
    expect(k1).not.toContain("203.0.113.7");
  });

  it("maps upstream 429 responses to spend_cap", async () => {
    const limited = async () => new Response("rate limited", { status: 429 });
    expect(await runIntake("a support bot", "test-key", limited)).toEqual({ ok: false, reason: "spend_cap" });
  });

  it("maps upstream 500 responses to upstream_error", async () => {
    const down = async () => new Response("error", { status: 500 });
    expect(await runIntake("a support bot", "test-key", down)).toEqual({ ok: false, reason: "upstream_error" });
  });

  it("rejects lead submissions with a filled honeypot field", () => {
    const res = LeadSchema.safeParse({
      reportId: "550e8400-e29b-41d4-a716-446655440000",
      email: "user@example.com",
      website: "https://spam.example",
    });
    expect(res.success).toBe(false);
  });
});
