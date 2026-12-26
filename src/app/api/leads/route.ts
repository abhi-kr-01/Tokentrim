import { allowed } from "../../../lib/db/guard";
import { getReport, saveLead } from "../../../lib/db/reports";
import { LeadSchema } from "../../../lib/schemas/lead";

async function sendEmail(to: string, link: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "TokenTrim <onboarding@resend.dev>", to,
      subject: "Your TokenTrim report", text: `Your LLM cost report: ${link}` }),
  });
  if (!res.ok) console.error("Resend email failed", { status: res.status });
  return res.ok;
}

export async function POST(req: Request) {
  const body = LeadSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Check your email address" }, { status: 400 });
  try {
    if (!(await allowed(req, "lead", 3, 90))) return Response.json({ error: "Daily limit reached" }, { status: 429 });
    if (!(await getReport(body.data.reportId))) return Response.json({ error: "Report not found" }, { status: 404 });
    await saveLead(body.data);
    const link = `${process.env.APP_URL ?? new URL(req.url).origin}/r/${body.data.reportId}`;
    const emailed = await sendEmail(body.data.email, link).catch(() => false);
    return Response.json({ emailed });
  } catch {
    return Response.json({ error: "Could not save your details" }, { status: 500 });
  }
}
