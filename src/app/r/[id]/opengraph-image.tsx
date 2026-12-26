import { ImageResponse } from "next/og";
import { getReport } from "../../../lib/db/reports";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Possible yearly LLM savings";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const r = await getReport((await params).id);
  if (!r) {
    return new ImageResponse(
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0f172a", color: "white" }}>
        <div style={{ fontSize: 56 }}>Report not found</div>
        <div style={{ fontSize: 32, marginTop: 16, color: "#94a3b8" }}>TokenTrim LLM Cost Optimizer</div>
      </div>,
      size,
    );
  }
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0f172a", color: "white" }}>
      <div style={{ fontSize: 44 }}>Possible LLM savings per year</div>
      <div style={{ fontSize: 180, color: "#6ee7b7" }}>{`$${Math.round(r.annualSavings).toLocaleString("en-US")}`}</div>
      <div style={{ fontSize: 36 }}>{`${`$${Math.round(r.currentUsd).toLocaleString("en-US")}/mo → $${Math.round(r.optimisedUsd).toLocaleString("en-US")}/mo · TokenTrim`} `}</div>
    </div>, size);
}
