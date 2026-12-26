import Link from "next/link";
import { BrandMark } from "./brand-mark";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <BrandMark className="h-10 w-10" />
      <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-accent">404 — Page not found</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        We couldn&apos;t find that page.
      </h1>
      <p className="mt-3 text-base text-ink-muted">
        If you opened a saved report link, double-check the URL — or start fresh with your own workload.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex min-h-[44px] items-center rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
      >
        Back to TokenTrim
      </Link>
    </main>
  );
}
