import type { Metadata, Viewport } from "next";
import "./globals.css";

const appUrl = process.env.APP_URL ?? "https://tokentrim-chi-three.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "TokenTrim: see what your LLM bill should be",
  description: "Describe your workload and compare cheaper models, caching and batch pricing. Free, with no login.",
  openGraph: {
    title: "TokenTrim: see what your LLM bill should be",
    description: "Compare cheaper models, prompt caching and batch pricing. Free, with no login.",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim: see what your LLM bill should be",
    description: "Compare cheaper models, prompt caching and batch pricing. Free, with no login.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <a
          href="#main"
          className="sr-only fixed left-3 top-3 z-50 rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white focus:not-sr-only"
        >
          Skip to calculator
        </a>
        {children}
      </body>
    </html>
  );
}
