import { allowed } from "../../../lib/db/guard";
import { saveReport, toSnapshot } from "../../../lib/db/reports";
import { WorkloadSchema } from "../../../lib/schemas/workload";

export async function POST(req: Request) {
  const body = WorkloadSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid workload" }, { status: 400 });
  try {
    // Savings are recomputed here; numbers sent by the browser are never trusted.
    const snapshot = toSnapshot(body.data);
    if (!(await allowed(req, "report", 20, 1000))) return Response.json({ error: "Daily limit reached" }, { status: 429 });
    return Response.json({ id: await saveReport(snapshot) });
  } catch {
    return Response.json({ error: "Could not save the report" }, { status: 500 });
  }
}
