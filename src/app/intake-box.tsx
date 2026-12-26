"use client";
import { useState } from "react";
import { MAX_INTAKE_CHARS, type IntakeResponse, type IntakeResult } from "../lib/schemas/intake";

const MESSAGES: Record<string, string> = {
  disabled: "AI intake is currently turned off.",
  rate_limited: "You have used today's AI requests.",
  spend_cap: "The daily AI limit is reached.",
  timeout: "The AI took too long to respond.",
  invalid_output: "The AI returned an unreadable response.",
  upstream_error: "The AI service could not be reached.",
  bad_input: "Write between 10 and 2,000 characters.",
};

export function IntakeBox({ onExtract }: { onExtract: (lines: IntakeResponse["lines"]) => void }) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: text }),
      });
      const out = (await res.json()) as IntakeResult;
      if (out.ok) onExtract(out.data.lines);
      else setStatus(`${MESSAGES[out.reason] ?? "AI intake is unavailable."} Use the manual form below.`);
    } catch {
      setStatus("AI intake is unavailable. Use the manual form below.");
    }
    setBusy(false);
  }

  return (
    <section
      id="intake"
      aria-labelledby="intake-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor="desc" id="intake-heading" className="text-base font-semibold text-slate-900">
          Describe your workload in plain English
        </label>
        <span className="text-xs text-slate-600">
          Optional AI fill · {text.length}/{MAX_INTAKE_CHARS} chars
        </span>
      </div>
      <p id="desc-hint" className="mt-1 text-sm text-slate-600">
        AI only parses your text into editable fields below. All cost math is deterministic code.
      </p>
      <textarea
        id="desc"
        aria-describedby="desc-hint"
        rows={3}
        maxLength={MAX_INTAKE_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500"
        placeholder="Support bot on GPT-6.3 Astra, 40k chats a month, long system prompt. A nightly job tags 200k tickets."
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={send}
          disabled={busy}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {busy ? "Reading…" : "Fill the form"}
        </button>
        {status && (
          <p role="status" className="text-sm font-medium text-amber-900">
            {status}
          </p>
        )}
      </div>
    </section>
  );
}
