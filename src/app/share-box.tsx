"use client";
import { useState } from "react";
import type { Workload } from "../lib/schemas/workload";

export function ShareBox({ workload, efficient }: { workload: Workload; efficient: boolean }) {
  const [id, setId] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const post = async (url: string, data: unknown) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const out = (await res.json()) as { id?: string; emailed?: boolean; error?: string };
    if (!res.ok) throw new Error(out.error);
    return out;
  };
  const run = async (task: () => Promise<void>) => {
    setBusy(true); setStatus("");
    try { await task(); } catch (e) { setStatus(e instanceof Error ? e.message : "Something went wrong"); }
    setBusy(false);
  };
  const button = "mt-3 rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60";
  const input = "mt-1 w-full rounded border border-slate-400 p-2";
  if (!id) return (
    <div className="mt-6">
      <button className={button} disabled={busy} onClick={() => run(async () => setId((await post("/api/reports", workload)).id ?? ""))}>Save and get a share link</button>
      <p role="status">{status}</p>
    </div>);
  return (
    <form className="mt-6 grid gap-3" onSubmit={(e) => {
      e.preventDefault();
      const f = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== ""));
      void run(async () => {
        const out = await post("/api/leads", { reportId: id, ...f });
        setStatus(out.emailed ? "Saved. Check your email." : "Saved, but the email could not be sent. Copy your link.");
      });
    }}>
      <p>Public link: <a className="break-all underline" href={`/r/${id}`}>{`${location.origin}/r/${id}`}</a></p>
      <h2 className="font-semibold">{efficient ? "Tell me when prices drop for my stack" : "Email me this report"}</h2>
      <label>Email<input className={input} type="email" name="email" required /></label>
      <label>Company (optional)<input className={input} name="company" maxLength={120} /></label>
      <label>Role (optional)<input className={input} name="role" maxLength={80} /></label>
      <label>Monthly LLM spend (optional)
        <select className={input} name="spendBand"><option value="">Choose</option><option value="lt_100">Under $100</option><option value="100_1k">$100 to $1,000</option><option value="1k_10k">$1,000 to $10,000</option><option value="gt_10k">Over $10,000</option></select></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button className={button} disabled={busy}>Send</button>
      <p role="status">{status}</p>
    </form>
  );
}
