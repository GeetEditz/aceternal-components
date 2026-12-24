"use client";

import { useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Crop, type CropProps } from "@/registry/crop/crop";

const VARIANTS = ["default", "cover", "portrait", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const PHOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1000" width="1400" height="1000"><rect width="1400" height="1000" fill="#ffd3a1"/><circle cx="980" cy="330" r="130" fill="#ff5b2e"/><path d="M0 640L330 330 560 560 760 380 1400 860V1000H0z" fill="#1d3bff"/><path d="M330 330L450 450 350 500 250 405z" fill="#fff"/><path d="M0 760Q400 640 760 780T1400 740V1000H0z" fill="#0f6b4a"/><path d="M620 1000L700 790H730L860 1000z" fill="#ffd3a1"/><path d="M250 900V760M250 700L190 820H310zM1130 900V760M1130 690L1060 820H1200z" stroke="#111113" stroke-width="16" fill="#111113"/></svg>')}`;
const WIDE = { width: "min(560px, 100%)", minWidth: 0 };
function Try(look: Partial<CropProps>) {
  const [url, setUrl] = useState("");
  return (
    <div style={WIDE}>
      <Crop src={PHOTO} alt="Mountains at sunset" height={360} {...look} onSave={(b) => setUrl(URL.createObjectURL(b))} />
      <div style={{ display: "flex", alignItems: "center", gap: 14, height: 72, marginTop: 14 }}>
        {url ? <span style={{ width: Math.min(160, 64 * (look.aspect ?? 1)), aspectRatio: look.aspect ?? 1, borderRadius: look.round ? "50%" : 6, background: `url(${url}) center/cover` }} /> : null}
        <span style={{ fontSize: 15, color: look.ink ?? "#5f5f68" }}>{url ? "Your new picture" : "Press Save to see it here"}</span>
      </div>
    </div>
  );
}

export function CropDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Try round output={400} /> : null}
      {v === "cover" ? <Try aspect={2.6} output={1600} /> : null}
      {v === "portrait" ? <Try aspect={4 / 5} accent="#ff5b2e" /> : null}
      {v === "dark" ? <Try ink="#f4f4f5" paper="#09090b" accent="#8ea0ff" /> : null}
    </main>
  );
}
