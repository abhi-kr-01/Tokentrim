"use client";
import { useState } from "react";
import type { Workload } from "../lib/schemas/workload";

export function ShareBox({ workload, efficient }: { workload: Workload; efficient: boolean }) {
  const [id, setId] = useState("");
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const shareUrl = id && typeof window !== "undefined" ? `${window.location.origin}/r/${id}` : id ? `/r/${id}` : "";

  const post = async (url: string, data: unknown) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const out = (await res.json().catch(() => ({}))) as { id?: string; emailed?: boolean; error?: string };
    if (!res.ok) throw new Error(out.error ?? "Request failed. Please try again.");
    return out;
  };
  const run = async (task: () => Promise<void>) => {
    setBusy(true); setStatus("");
    try { await task(); } catch (e) { setStatus(e instanceof Error ? e.message : "Something went wrong"); }
    setBusy(false);
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus("Could not copy automatically. Select the link above and copy it.");
    }
  };

  const button = "mt-3 rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60";
  const input = "mt-1 w-full rounded border border-slate-400 bg-white p-2";
  if (!id) return (
    <div className="mt-6">
      <button type="button" className={button} disabled={busy} onClick={() => run(async () => setId((await post("/api/reports", workload)).id ?? ""))}>
        {busy ? "Saving…" : "Save and get a share link"}
      </button>
      <p role="status" className="mt-2">{status}</p>
    </div>);
  return (
    <div className="mt-6 space-y-4">
      <div className="rounded border border-slate-300 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-700">Public link (email, company, and labels are stripped)</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <a className="min-w-0 flex-1 break-all text-sm underline" href={`/r/${id}`}>{shareUrl}</a>
          <button type="button" onClick={copyLink} className="shrink-0 rounded border border-slate-900 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 hover:bg-slate-100">
            {copied ? "Copied!" : "Copy link"}
          </button>
        </div>
      </div>

      <form className="grid gap-3" onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== ""));
        void run(async () => {
          const out = await post("/api/leads", { reportId: id, ...f });
          setStatus(
            out.emailed
              ? "Saved and emailed. Use the link above anytime to revisit or share."
              : "Saved! Email delivery is unavailable right now (without a verified sender domain, Resend only sends to the account owner). Use the Copy link button above.",
          );
        });
      }}>
        <h2 className="font-semibold">{efficient ? "Tell me when prices drop for my stack" : "Email me this report"}</h2>
        <label>Email<input className={input} type="email" name="email" maxLength={254} required /></label>
        <label>Company (optional)<input className={input} name="company" maxLength={120} /></label>
        <label>Role (optional)<input className={input} name="role" maxLength={80} /></label>
        <label>Monthly LLM spend (optional)
          <select className={input} name="spendBand"><option value="">Choose</option><option value="lt_100">Under $100</option><option value="100_1k">$100 to $1,000</option><option value="1k_10k">$1,000 to $10,000</option><option value="gt_10k">Over $10,000</option></select></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button type="submit" className={button} disabled={busy}>{busy ? "Sending…" : "Send"}</button>
        <p className="text-xs text-slate-600">Note: in test mode without a verified Resend domain, email reaches only the account owner; your report is still saved and shareable via the link above.</p>
        <p role="status">{status}</p>
      </form>
    </div>
  );
}
