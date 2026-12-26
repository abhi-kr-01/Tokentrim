import { ImageResponse } from "next/og";
import { getReport } from "../../../lib/db/reports";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "TokenTrim estimated yearly LLM savings";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const r = await getReport((await params).id);

  if (!r) {
    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#faf7f2",
          color: "#1f1d1a",
          borderTop: "14px solid #b3472e",
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 700, color: "#b3472e" }}>TokenTrim</div>
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 20 }}>Report not found</div>
        <div style={{ fontSize: 30, marginTop: 14, color: "#5e5850" }}>
          Estimate your own LLM API savings — free, no login.
        </div>
      </div>,
      size,
    );
  }

  const pct = r.currentUsd > 0 ? Math.round((r.monthlySavings / r.currentUsd) * 100) : 0;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 80px",
        background: "#faf7f2",
        color: "#1f1d1a",
        borderTop: "16px solid #b3472e",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "#1f1d1a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#faf7f2",
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            T
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, color: "#1f1d1a" }}>TokenTrim</div>
        </div>
        {pct > 0 && (
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: "#1e6b4d",
              background: "#eaf4ef",
              padding: "10px 22px",
              borderRadius: 999,
            }}
          >
            {`${pct}% lower bill`}
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 34, fontWeight: 600, color: "#5e5850" }}>
          Estimated LLM savings per year
        </div>
        <div
          style={{
            fontSize: 168,
            fontWeight: 800,
            color: "#1e6b4d",
            lineHeight: 1.02,
            marginTop: 10,
            letterSpacing: -4,
          }}
        >
          {usd(r.annualSavings)}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "2px solid #e4ddd0",
          paddingTop: 24,
          fontSize: 30,
          color: "#5e5850",
        }}
      >
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <strong style={{ color: "#1f1d1a" }}>{`${usd(r.currentUsd)}/mo`}</strong>
          <span>→</span>
          <strong style={{ color: "#1e6b4d" }}>{`${usd(r.optimisedUsd)}/mo`}</strong>
        </div>
        <div style={{ fontSize: 24 }}>Public estimate from list prices</div>
      </div>
    </div>,
    size,
  );
}
