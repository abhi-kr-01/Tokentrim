import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/db/guard", () => ({
  allowed: vi.fn(async () => true),
}));
vi.mock("../src/lib/db/reports", () => ({
  getReport: vi.fn(async () => ({ annualSavings: 1000 })),
  saveLead: vi.fn(async () => undefined),
}));

import { POST } from "../src/app/api/leads/route";
import { allowed } from "../src/lib/db/guard";
import { getReport, saveLead } from "../src/lib/db/reports";

const VALID_ID = "550e8400-e29b-41d4-a716-446655440000";
const ORIGINAL_ENV = { ...process.env };
const req = (body: unknown) =>
  new Request("http://localhost/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": "1.2.3.4" },
    body: JSON.stringify(body),
  });

describe("POST /api/leads", () => {
  beforeEach(() => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.APP_URL = "https://tokentrim-chi-three.vercel.app";
    vi.mocked(allowed).mockResolvedValue(true);
    vi.mocked(getReport).mockResolvedValue({ annualSavings: 1000 } as never);
    vi.mocked(saveLead).mockClear();
  });
  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it("stores lead and returns emailed: true when Resend accepts", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("{}", { status: 200 }));
    const res = await POST(req({ reportId: VALID_ID, email: "founder@example.com", company: "Acme", spendBand: "1k_10k" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ emailed: true });
    expect(saveLead).toHaveBeenCalledOnce();
  });

  it("still saves lead and returns emailed: false when Resend rejects (e.g. unverified domain)", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("forbidden", { status: 403 }));
    const res = await POST(req({ reportId: VALID_ID, email: "other@example.com" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ emailed: false });
    expect(saveLead).toHaveBeenCalledOnce();
    expect(errSpy).toHaveBeenCalledWith("Resend email failed", { status: 403 });
  });

  it("rejects invalid emails and honeypot spam with 400", async () => {
    const badEmail = await POST(req({ reportId: VALID_ID, email: "not-an-email" }));
    expect(badEmail.status).toBe(400);
    const spam = await POST(req({ reportId: VALID_ID, email: "bot@example.com", website: "http://spam" }));
    expect(spam.status).toBe(400);
    expect(saveLead).not.toHaveBeenCalled();
  });

  it("returns 429 when daily lead limit is reached", async () => {
    vi.mocked(allowed).mockResolvedValueOnce(false);
    const res = await POST(req({ reportId: VALID_ID, email: "founder@example.com" }));
    expect(res.status).toBe(429);
    expect(saveLead).not.toHaveBeenCalled();
  });

  it("returns 404 when the referenced report does not exist", async () => {
    vi.mocked(getReport).mockResolvedValueOnce(null);
    const res = await POST(req({ reportId: VALID_ID, email: "founder@example.com" }));
    expect(res.status).toBe(404);
    expect(saveLead).not.toHaveBeenCalled();
  });
});
