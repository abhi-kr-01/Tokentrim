"use client";
import { useState } from "react";
import { MAX_INTAKE_CHARS, type IntakeResponse, type IntakeResult } from "../lib/schemas/intake";

const MESSAGES: Record<string, string> = {
  disabled: "AI auto-fill is turned off right now.",
  rate_limited: "You've used today's free AI fills.",
  spend_cap: "Today's shared AI limit is full.",
  timeout: "That took longer than expected.",
  invalid_output: "We couldn't make sense of that reply.",
  upstream_error: "We couldn't reach the AI helper just now.",
  bad_input: "Write a bit more detail (10 to 2,000 characters) so we have enough to go on.",
};

const EXAMPLES = [
  {
    label: "Support bot + ticket tagger",
    text: "We run a customer support bot on GPT-6.3 Astra, about 40k chats a month with a long system prompt (~3k input tokens, 400 output). We also have a nightly job that tags 200k tickets on Claude Sonnet 5.6 and can wait 24 hours.",
  },
  {
    label: "Code review helper",
    text: "Internal code review assistant on Claude Opus 5.6 handling 15k PR checks a month. Around 4,000 input tokens and 800 output tokens each, mostly repeated repo rules. Needs strong quality.",
  },
] as const;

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
      if (out.ok) {
        onExtract(out.data.lines);
      } else if (out.reason === "bad_input" as string) {
        setStatus(MESSAGES.bad_input!);
      } else {
        setStatus(`${MESSAGES[out.reason] ?? "That didn't work."} No worries — you can fill it in by hand below.`);
      }
    } catch {
      setStatus("That didn't work — no worries, you can fill it in by hand below.");
    }
    setBusy(false);
  }

  return (
    <section
      id="intake"
      aria-labelledby="intake-heading"
      className="paper-card rounded-2xl p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor="desc" id="intake-heading" className="font-display text-xl font-semibold text-ink sm:text-2xl">
          Tell us how you use LLMs, in your own words
        </label>
        <span className="text-xs font-medium text-ink-muted tabular-nums">
          {text.length.toLocaleString("en-US")} / {MAX_INTAKE_CHARS.toLocaleString("en-US")} chars
        </span>
      </div>
      <p id="desc-hint" className="mt-1.5 text-sm text-ink-muted">
        Optional shortcut: we&apos;ll turn your note into editable fields below. All cost math stays deterministic code.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted">Try an example:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => {
              setText(ex.text);
              setStatus("");
            }}
            className="inline-flex min-h-[36px] items-center rounded-full border border-border bg-surface-muted px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-bg"
          >
            {ex.label}
          </button>
        ))}
      </div>

      <textarea
        id="desc"
        aria-describedby="desc-hint"
        rows={3}
        maxLength={MAX_INTAKE_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="mt-3 w-full rounded-xl border border-border bg-bg p-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/80 transition-colors hover:border-border-strong"
        placeholder="e.g. Support bot on GPT-6.3 Astra, 40k chats/month with a long system prompt. Nightly job tags 200k tickets."
      />

      <div className="mt-3.5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={send}
          disabled={busy}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {busy ? "Reading your notes…" : "Fill the form for me"}
        </button>
        <a
          href="#workloads-heading"
          className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          Skip to manual form
        </a>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {status && (
          <p
            role="status"
            className="mt-3 rounded-xl border border-warn-border bg-warn-bg px-4 py-2.5 text-sm font-medium text-warn-ink"
          >
            {status}
          </p>
        )}
      </div>
    </section>
  );
}
