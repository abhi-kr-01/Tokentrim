"use client";
import { useState } from "react";
import type { Workload } from "../lib/schemas/workload";

export function ShareBox({ workload, efficient }: { workload: Workload; efficient: boolean }) {
  const [id, setId] = useState("");
  const [status, setStatus] = useState<{ kind: "ok" | "warn" | "error"; text: string } | null>(null);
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
    if (!res.ok) throw new Error(out.error ?? "That didn't go through — please try again.");
    return out;
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setStatus(null);
    try {
      await task();
    } catch (e) {
      setStatus({
        kind: "error",
        text: e instanceof Error ? e.message : "Something went wrong — please try again.",
      });
    }
    setBusy(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus({
        kind: "warn",
        text: "Couldn't copy automatically — select the link above and copy it.",
      });
    }
  };

  const inputCls =
    "mt-1.5 min-h-[44px] w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-ink transition-colors hover:border-border-strong";

  if (!id) {
    return (
      <div id="share-heading" className="border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">Share or save this snapshot</h3>
            <p className="mt-0.5 text-sm text-ink-muted">
              Generates a clean public link — email, company name, and labels are always stripped.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const out = await post("/api/reports", workload);
                if (out.id) setId(out.id);
              })
            }
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {busy ? "Saving snapshot…" : "Save & get a share link"}
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {status && (
            <p
              role="status"
              className="mt-3 rounded-xl border border-warn-border bg-warn-bg px-4 py-2.5 text-sm font-medium text-warn-ink"
            >
              {status.text}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div id="share-heading" className="space-y-6 border-t border-border pt-6">
      <div className="rounded-2xl border border-savings/30 bg-savings-soft p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-savings">
          Your public link is ready
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Email, company name, and free-text labels are never included on this link.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <a
            href={`/r/${id}`}
            className="min-w-0 flex-1 break-all rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-medium text-ink underline underline-offset-4 hover:border-border-strong"
          >
            {shareUrl}
          </a>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
        </div>
      </div>

      <form
        className="rounded-2xl border border-border bg-surface-muted/60 p-5 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v !== ""));
          void run(async () => {
            const out = await post("/api/leads", { reportId: id, ...f });
            setStatus(
              out.emailed
                ? { kind: "ok", text: "Saved and emailed! You can also keep the link above to share anytime." }
                : {
                    kind: "warn",
                    text: "Saved! Email couldn't be delivered right now (without a verified sender domain, Resend only delivers to the account owner). Use the Copy link button above.",
                  },
            );
          });
        }}
      >
        <h3 className="font-display text-xl font-semibold text-ink">
          {efficient ? "Tell me when prices drop for my stack" : "Email me this report"}
        </h3>
        <p className="mt-1 text-sm text-ink-muted">
          {efficient
            ? "No sales spam — just a note if provider prices move enough to help you."
            : "Optional — keep a copy in your inbox or share your spend band if you'd like to talk to Meterline."}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-ink sm:col-span-2">
            Email <span className="text-accent">*</span>
            <input
              className={inputCls}
              type="email"
              name="email"
              maxLength={254}
              placeholder="you@company.com"
              required
            />
          </label>
          <label className="text-sm font-medium text-ink">
            Company <span className="text-xs font-normal text-ink-muted">(optional)</span>
            <input className={inputCls} name="company" maxLength={120} placeholder="Acme Labs" />
          </label>
          <label className="text-sm font-medium text-ink">
            Role <span className="text-xs font-normal text-ink-muted">(optional)</span>
            <input className={inputCls} name="role" maxLength={80} placeholder="Founding engineer" />
          </label>
          <label className="text-sm font-medium text-ink sm:col-span-2">
            Monthly LLM spend <span className="text-xs font-normal text-ink-muted">(optional)</span>
            <select className={inputCls} name="spendBand">
              <option value="">Prefer not to say</option>
              <option value="lt_100">Under $100</option>
              <option value="100_1k">$100 to $1,000</option>
              <option value="1k_10k">$1,000 to $10,000</option>
              <option value="gt_10k">Over $10,000</option>
            </select>
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {busy ? "Sending…" : "Send report"}
          </button>
          <span className="text-xs text-ink-muted">
            Your email stays private and is never shown on the public link.
          </span>
        </div>

        <p className="mt-3 text-xs text-ink-muted">
          Test-mode note: without a verified Resend domain, email reaches only the account owner; your report is always
          saved and shareable via the link above.
        </p>

        <div aria-live="polite" aria-atomic="true">
          {status && (
            <p
              role="status"
              className={`mt-3 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                status.kind === "ok"
                  ? "border-savings/30 bg-savings-soft text-savings"
                  : "border-warn-border bg-warn-bg text-warn-ink"
              }`}
            >
              {status.text}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
