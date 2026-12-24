import "./globals.css";
export const metadata = { title: "TokenTrim: cut your LLM API bill", description: "Estimate savings from cheaper models, caching and batch pricing." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="bg-white text-slate-900">{children}</body></html>;
}
