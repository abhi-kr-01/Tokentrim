"use client";
import { useState } from "react";
import { MAX_INTAKE_CHARS, type IntakeResponse, type IntakeResult } from "../lib/schemas/intake";

const MESSAGES: Record<string, string> = {
  rate_limited: "You have used today's AI requests.", spend_cap: "The daily AI limit is reached.",
  timeout: "The AI took too long.", bad_input: "Write at least 10 characters.",
};

export function IntakeBox({ onExtract }: { onExtract: (lines: IntakeResponse["lines"]) => void }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true); setStatus("");
    try {
      const res = await fetch("/api/intake", { method: "POST", body: JSON.stringify({ description: text }) });
      const out = (await res.json()) as IntakeResult;
      if (out.ok) onExtract(out.data.lines);
      else setStatus(`${MESSAGES[out.reason] ?? "AI intake is unavailable."} Use the form below.`);
    } catch { setStatus("AI intake is unavailable. Use the form below."); }
    setBusy(false);
  }
  return (
    <div className="mt-4">
      <label htmlFor="desc" className="font-semibold">Describe your workload in your own words</label>
      <textarea id="desc" rows={3} maxLength={MAX_INTAKE_CHARS} value={text} onChange={(e) => setText(e.target.value)}
        className="mt-1 w-full rounded border border-slate-400 p-2"
        placeholder="Support bot on GPT-6.3 Astra, 40k chats a month, long system prompt. A nightly job tags 200k tickets." />
      <button onClick={send} disabled={busy} className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60">{busy ? "Reading…" : "Fill the form"}</button>
      <p role="status" className="mt-2">{status}</p>
    </div>
  );
}
