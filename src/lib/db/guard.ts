import { takeSlot } from "../llm/limits";

export const clientIp = (req: Request) =>
  req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

export async function allowed(req: Request, scope: string, perIp: number, total: number) {
  return (await takeSlot(process.env.DATABASE_URL ?? "", clientIp(req), scope, perIp, total)) === "ok";
}
