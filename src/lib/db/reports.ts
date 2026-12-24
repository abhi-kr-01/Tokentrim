import { neon } from "@neondatabase/serverless";
import { CATALOG } from "../catalog";
import { analyseWorkload } from "../engine";
import type { Workload } from "../schemas/workload";
import type { Lead } from "../schemas/lead";

/** Public data only. Free-text labels are dropped because they may name a company. */
export function toSnapshot(workload: Workload) {
  const result = analyseWorkload(workload, CATALOG);
  return {
    ...result,
    lines: result.lines.map((r, i) => {
      const w = workload.lines[i]!;
      return { ...r, modelId: w.modelId, taskType: w.taskType, requestsPerMonth: w.requestsPerMonth,
        avgInputTokens: w.avgInputTokens, avgOutputTokens: w.avgOutputTokens };
    }),
  };
}
export type Snapshot = ReturnType<typeof toSnapshot>;

async function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = neon(process.env.DATABASE_URL);
  await sql`create table if not exists reports (id uuid primary key, snapshot jsonb not null, created_at timestamptz default now())`;
  await sql`create table if not exists leads (report_id uuid references reports(id), email text not null,
    company text, role text, spend_band text, created_at timestamptz default now())`;
  return sql;
}

export async function saveReport(snapshot: Snapshot) {
  const sql = await db();
  const id = crypto.randomUUID();
  await sql`insert into reports (id, snapshot) values (${id}, ${JSON.stringify(snapshot)})`;
  return id;
}

export async function getReport(id: string): Promise<Snapshot | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = await db();
  const rows = await sql`select snapshot from reports where id = ${id}`;
  return (rows[0]?.snapshot as Snapshot | undefined) ?? null;
}

export async function saveLead(l: Lead) {
  const sql = await db();
  await sql`insert into leads (report_id, email, company, role, spend_band)
    values (${l.reportId}, ${l.email}, ${l.company ?? null}, ${l.role ?? null}, ${l.spendBand ?? null})`;
}
