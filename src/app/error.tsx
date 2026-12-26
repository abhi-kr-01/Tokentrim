"use client";
import { BrandMark } from "./brand-mark";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <BrandMark className="h-10 w-10" />
      <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-accent">Something went sideways</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Well, that wasn&apos;t supposed to happen.
      </h1>
      <p className="mt-3 text-base text-ink-muted">
        No worries — your saved workloads stay in your browser. Try reloading this view.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[44px] items-center rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
        >
          Try again
        </button>
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          Start over
        </a>
      </div>
    </main>
  );
}
