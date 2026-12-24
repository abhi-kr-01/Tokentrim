import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export const PER_IP_PER_DAY = 5;
export const GLOBAL_PER_DAY = 100;

/** Counts in Postgres, so limits hold across serverless instances. Throws if the database fails. */
export async function takeSlot(databaseUrl: string, ip: string, scope = "intake",
  perIp = PER_IP_PER_DAY, total = GLOBAL_PER_DAY): Promise<"ok" | "rate_limited" | "spend_cap"> {
  const sql = neon(databaseUrl);
  await sql`create table if not exists intake_usage (day date, key text, count int not null, primary key (day, key))`;
  const bump = async (key: string) => {
    const rows = await sql`insert into intake_usage values (current_date, ${key}, 1)
      on conflict (day, key) do update set count = intake_usage.count + 1 returning count`;
    return Number(rows[0]?.count);
  };
  const hashed = createHash("sha256").update(`${new Date().toDateString()}:${ip}`).digest("hex");
  if ((await bump(`${scope}:${hashed}`)) > perIp) return "rate_limited";
  return (await bump(`${scope}:global`)) > total ? "spend_cap" : "ok";
}
