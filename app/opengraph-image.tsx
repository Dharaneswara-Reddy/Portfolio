import { ImageResponse } from "next/og";
import { hero, profile, readouts } from "@/lib/profile";
import { siteHost } from "@/lib/site";

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const paper = "#F7F6F2";
const ink = "#161614";
const muted = "#5E5D57";
const accent = "#C4430F";

// The share card mirrors the hero: headline, one accent word, the readout.
export default function OpenGraphImage() {
  const figures = readouts.slice(0, 3).map((r) => ({
    value: `${r.prefix ?? ""}${r.value.toFixed(r.decimals ?? 0)}${r.suffix ?? ""}`,
    label: r.label,
  }));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: paper,
          color: ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="52" height="52" viewBox="0 0 512 512">
              <rect width="512" height="512" rx="116" fill={ink} />
              <path
                d="M164 190 C 192 252, 214 306, 240 352 C 268 300, 304 238, 348 188"
                fill="none"
                stroke={paper}
                strokeWidth="50"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="374" cy="138" r="38" fill="#EA5A1F" />
            </svg>
            <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.5 }}>{profile.displayName}</div>
          </div>
          <div style={{ fontSize: 20, color: muted, letterSpacing: 3, textTransform: "uppercase" }}>
            {profile.role}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: 70,
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: -2.5,
            maxWidth: 1000,
          }}
        >
          {/* Satori lays text out with flexbox, so each word is its own item. */}
          {`${hero.lead} ${hero.emphasis} ${hero.tail}`.split(" ").map((word, i) => (
            <span
              key={`${word}-${i}`}
              style={{
                marginRight: 15,
                ...(word === hero.emphasis ? { color: accent, fontStyle: "italic" } : {}),
              }}
            >
              {word}
            </span>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", height: 1, background: "rgba(22,22,20,0.15)" }} />
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: 56 }}>
              {figures.map((figure) => (
                <div key={figure.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1.5 }}>{figure.value}</div>
                  <div style={{ fontSize: 18, color: muted }}>{figure.label}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 20, color: muted }}>{siteHost}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
