import { ImageResponse } from "next/og";
import { siteHost } from "@/lib/site";

export const runtime = "edge";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.28), transparent 38%), linear-gradient(135deg, #080B12 0%, #0F172A 100%)",
          color: "#F1F5F9",
          display: "flex",
          flexDirection: "column",
          fontFamily: "Arial, Helvetica, sans-serif",
          height: "100%",
          justifyContent: "center",
          padding: "72px",
          textAlign: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            color: "#34D399",
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 2,
            marginBottom: 24,
            textTransform: "uppercase",
          }}
        >
          ML Engineer
        </div>
        <div
          style={{
            color: "#F8FAFC",
            fontSize: 72,
            fontWeight: 800,
            letterSpacing: -3,
            lineHeight: 1.05,
            maxWidth: 980,
          }}
        >
          Venkata Dharaneswara Reddy
        </div>
        <div
          style={{
            color: "#93A4BC",
            fontSize: 30,
            marginTop: 24,
          }}
        >
          RAG Pipelines | MLOps | LLM Systems
        </div>
        <div
          style={{
            color: "#60A5FA",
            fontSize: 24,
            marginTop: 36,
          }}
        >
          {siteHost}
        </div>
      </div>
    ),
    size,
  );
}
