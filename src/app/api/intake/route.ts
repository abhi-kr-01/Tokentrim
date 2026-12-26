import { runIntake } from "../../../lib/llm/intake";
import { takeSlot } from "../../../lib/llm/limits";
import { IntakeRequestSchema, type IntakeResult } from "../../../lib/schemas/intake";

const reply = (result: IntakeResult, status = 200) => Response.json(result, { status });

export async function POST(req: Request) {
  const { GROQ_API_KEY, DATABASE_URL, AI_INTAKE_DISABLED } = process.env;
  const disabled = ["1", "true"].includes((AI_INTAKE_DISABLED ?? "").trim().toLowerCase());
  // Fail closed: without a working counter there is no AI call.
  if (!GROQ_API_KEY || !DATABASE_URL || disabled) return reply({ ok: false, reason: "disabled" }, 503);
  const body = IntakeRequestSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ ok: false, reason: "bad_input" }, { status: 400 });
  try {
    const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const slot = await takeSlot(DATABASE_URL, ip);
    if (slot !== "ok") return reply({ ok: false, reason: slot }, 429);
  } catch {
    return reply({ ok: false, reason: "disabled" }, 503);
  }
  return reply(await runIntake(body.data.description, GROQ_API_KEY));
}
