import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const appUrl = process.env.APP_URL ?? "https://tokentrim-chi-three.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "TokenTrim — See what your LLM bill should be",
  description: "Tell us how you use LLMs and compare cheaper models, caching, and batch pricing. Free, with no login.",
  openGraph: {
    title: "TokenTrim — See what your LLM bill should be",
    description: "Compare cheaper models, prompt caching, and batch pricing. Free, with no login.",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim — See what your LLM bill should be",
    description: "Compare cheaper models, prompt caching, and batch pricing. Free, with no login.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#141210" },
  ],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only fixed left-3 top-3 z-50 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink focus:not-sr-only"
        >
          Skip to calculator
        </a>
        {children}
      </body>
    </html>
  );
}
