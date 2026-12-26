import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/llm/limits", () => ({
  takeSlot: vi.fn(async () => "ok"),
}));
vi.mock("../src/lib/llm/intake", async () => {
  const actual = await vi.importActual<typeof import("../src/lib/llm/intake")>("../src/lib/llm/intake");
  return { ...actual, runIntake: vi.fn(async () => ({ ok: true, data: { lines: [] } })) };
});

import { POST } from "../src/app/api/intake/route";
import { takeSlot } from "../src/lib/llm/limits";
import { runIntake } from "../src/lib/llm/intake";
import { MAX_INTAKE_CHARS } from "../src/lib/schemas/intake";

const ORIGINAL_ENV = { ...process.env };
const req = (body: unknown) =>
  new Request("http://localhost/api/intake", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": "1.2.3.4" },
    body: JSON.stringify(body),
  });

describe("POST /api/intake guards", () => {
  beforeEach(() => {
    process.env.GROQ_API_KEY = "test-key";
    process.env.DATABASE_URL = "postgres://example.invalid/db";
    delete process.env.AI_INTAKE_DISABLED;
    vi.mocked(takeSlot).mockResolvedValue("ok");
    vi.mocked(runIntake).mockClear();
  });
  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  it("returns 503 disabled when AI_INTAKE_DISABLED=true", async () => {
    process.env.AI_INTAKE_DISABLED = "true";
    const res = await POST(req({ description: "Support bot with 40k chats a month" }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, reason: "disabled" });
    expect(runIntake).not.toHaveBeenCalled();
  });

  it("returns 503 disabled when AI_INTAKE_DISABLED=1", async () => {
    process.env.AI_INTAKE_DISABLED = "1";
    const res = await POST(req({ description: "Support bot with 40k chats a month" }));
    expect(res.status).toBe(503);
    expect(runIntake).not.toHaveBeenCalled();
  });

  it("returns 400 when description exceeds max length", async () => {
    const res = await POST(req({ description: "a".repeat(MAX_INTAKE_CHARS + 1) }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, reason: "bad_input" });
    expect(runIntake).not.toHaveBeenCalled();
  });

  it("returns 429 spend_cap when the daily global limit is reached", async () => {
    vi.mocked(takeSlot).mockResolvedValueOnce("spend_cap");
    const res = await POST(req({ description: "Support bot with 40k chats a month" }));
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ ok: false, reason: "spend_cap" });
    expect(runIntake).not.toHaveBeenCalled();
  });

  it("returns 429 rate_limited when the per-IP limit is reached", async () => {
    vi.mocked(takeSlot).mockResolvedValueOnce("rate_limited");
    const res = await POST(req({ description: "Support bot with 40k chats a month" }));
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ ok: false, reason: "rate_limited" });
    expect(runIntake).not.toHaveBeenCalled();
  });
});
