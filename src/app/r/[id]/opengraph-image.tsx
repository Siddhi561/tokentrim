import { ImageResponse } from "next/og";
import { loadReport } from "@/lib/report/load";
import { shareSummary } from "@/lib/report/summary";

export const alt = "TokenTrim LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await loadReport(id).catch(() => null);
  const s = report ? shareSummary(report.result.monthlySaving, report.result.annualSaving) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1020",
          color: "#ffffff",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 38, fontWeight: 700, color: "#93c5fd" }}>
          TokenTrim
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 34, color: "#cbd5e1" }}>
            {s ? "Estimated LLM API savings" : "LLM cost report"}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: s && s.big.length > 10 ? 96 : 150,
              fontWeight: 800,
              color: s?.low ? "#ffffff" : "#4ade80",
              marginTop: 12,
            }}
          >
            {s ? s.big : "Report not found"}
          </div>
          <div style={{ display: "flex", fontSize: 40, color: "#cbd5e1", marginTop: 8 }}>
            {s ? s.small : ""}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#94a3b8" }}>
          Check your own LLM bill. Free, no login.
        </div>
      </div>
    ),
    { ...size },
  );
}