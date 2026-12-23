"use client";

import { useVariant } from "@/lib/use-variant";
import { Lightbox } from "@/registry/lightbox/lightbox";

const VARIANTS = ["default", "small", "dark", "single"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* Flat posters, drawn here so nothing has to be loaded. */
const poster = (w: number, h: number, bg: string, body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`)}`;
const IMAGES = [
  { w: 1200, h: 800, alt: "Low sun", bg: "#ff5b2e", b: '<circle cx="600" cy="520" r="300" fill="#ffd9a8"/><path d="M0 520H1200V800H0z" fill="#111113"/><path d="M330 590H870M400 650H800M470 710H730" stroke="#ffd9a8" stroke-width="18"/>' },
  { w: 800, h: 1000, alt: "Stairwell", bg: "#1d3bff", b: '<path d="M0 1000V800H200V600H400V400H600V200H800V1000z" fill="#fff"/><path d="M200 800H400V1000H200zM400 600H600V1000H400zM600 400H800V1000H600z" fill="#9db0ff"/>' },
  { w: 1000, h: 1000, alt: "Four quarters", bg: "#c9f24b", b: '<path d="M0 0A500 500 0 0 1 500 500H0z" fill="#111113"/><path d="M500 500A500 500 0 0 1 1000 1000V500z" fill="#fff"/><path d="M500 0H1000A500 500 0 0 1 500 500z" fill="#0f6b4a"/><path d="M0 1000A500 500 0 0 1 500 500V1000z" fill="#ff5b2e"/>' },
  { w: 1400, h: 800, alt: "Harbour", bg: "#d9d4ff", b: '<path d="M0 560H1400V800H0z" fill="#1d3bff"/><path d="M300 560H900L820 660H380z" fill="#111113"/><path d="M590 130V540H330z" fill="#fff"/><path d="M620 210V540H810z" fill="#ff5b2e"/><circle cx="1140" cy="220" r="90" fill="#ffb224"/>' },
  { w: 800, h: 1000, alt: "Vase", bg: "#ffb224", b: '<path d="M300 420H500C500 520 620 580 620 740S520 940 400 940 180 900 180 740 300 520 300 420z" fill="#111113"/><path d="M400 420V160M400 300C330 290 280 230 270 160 350 170 400 220 400 300M400 260C470 250 530 190 540 110 450 130 400 180 400 260" stroke="#0f6b4a" stroke-width="16" fill="#0f6b4a"/>' },
  { w: 1200, h: 800, alt: "Night road", bg: "#111113", b: '<path d="M520 300H680L1050 800H150z" fill="#3b3b42"/><path d="M596 340H604L612 440H588zM584 490H616L628 620H572zM566 670H634L648 800H552z" fill="#ffb224"/><circle cx="930" cy="170" r="70" fill="#fff"/>' },
].map((p) => ({ src: poster(p.w, p.h, p.bg, p.b), alt: p.alt, width: p.w, height: p.h }));
const MAX = { width: "100%", maxWidth: 1120, margin: "0 auto" };

export function LightboxDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#0b0b0d" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Lightbox images={IMAGES} style={MAX} /> : null}
      {v === "small" ? <Lightbox row={110} gap={6} radius={8} images={IMAGES} style={MAX} /> : null}
      {v === "dark" ? <Lightbox ink="#ffffff" paper="#0b0b0d" images={IMAGES} style={MAX} /> : null}
      {v === "single" ? <Lightbox row={360} radius={0} images={IMAGES.slice(2, 4)} style={MAX} /> : null}
    </main>
  );
}
