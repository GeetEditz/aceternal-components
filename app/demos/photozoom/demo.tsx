"use client";

import { useContext } from "react";

import { useVariant } from "@/lib/use-variant";
import { PhotoZoom, type PhotoGroup, type PhotoZoomProps } from "@/registry/photozoom/photozoom";
import { DemoMain, DemoTile } from "@/lib/demo-tile";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Photo zoom: a library of drawn photos ---------- */
const PAL = [["#ff5a2e", "#ffd23f", "#1b2350", "#fff4d6"], ["#1f3bff", "#9ad4ff", "#0c1a5c", "#ffffff"], ["#0e5a43", "#c9f24b", "#07301f", "#f4ffe0"], ["#ff8f9f", "#e6321b", "#3a0d16", "#fff0f0"], ["#17171a", "#ffb21a", "#4a4a52", "#f4efe2"], ["#8fd3ff", "#ffffff", "#2f9e5b", "#ff5a2e"], ["#f4efe2", "#d9480f", "#2b1fb8", "#17171a"], ["#5b3a8e", "#ff9a6b", "#23104a", "#ffe3cf"]];
const SCENE: [string, (c: string[], n: number) => string][] = [
  ["Sun over the sea", (c, n) => `<rect width="200" height="200" fill="${c[0]}"/><circle cx="${60 + (n % 5) * 20}" cy="104" r="${30 + (n % 3) * 8}" fill="${c[1]}"/><path d="M0 118h200v82H0z" fill="${c[2]}"/><path d="M50 140h80M70 158h90M30 176h70" stroke="${c[1]}" stroke-width="5"/>`],
  ["Mountains", (c, n) => `<rect width="200" height="200" fill="${c[1]}"/><path d="M-20 170 ${50 + (n % 4) * 12} 60l50 70 40-44 80 100z" fill="${c[0]}"/><path d="M-20 200l90-70 60 40 70-50v80z" fill="${c[2]}"/>`],
  ["A house front", (c, n) => `<rect width="200" height="200" fill="${c[0]}"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${24 + (i % 3) * 56}" y="${18 + Math.floor(i / 3) * 62}" width="40" height="46" fill="${(i + n) % 4 ? c[2] : c[1]}"/>`).join("")}`],
  ["Oranges on a plate", (c, n) => `<rect width="200" height="200" fill="${c[3]}"/><circle cx="100" cy="100" r="76" fill="${c[1]}"/>${[0, 1, 2].map((i) => { const a = i * 2.1 + n; return `<circle cx="${(100 + Math.cos(a) * 34).toFixed(1)}" cy="${(100 + Math.sin(a) * 34).toFixed(1)}" r="27" fill="${c[0]}"/>`; }).join("")}`],
  ["Someone in a hat", (c, n) => `<rect width="200" height="200" fill="${c[1]}"/><path d="M30 200c4-52 34-64 70-64s66 12 70 64z" fill="${c[2]}"/><circle cx="100" cy="98" r="36" fill="${["#c98a5e", "#8a5638", "#f0c39a"][n % 3]}"/><path d="M40 84h120l-26-10c-2-34-66-34-68 0z" fill="${c[0]}"/>`],
  ["A leaf", (c, n) => `<rect width="200" height="200" fill="${c[3]}"/><g transform="rotate(${n * 37} 100 100)"><path d="M100 14c60 50 60 122 0 172-60-50-60-122 0-172z" fill="${c[0]}"/><path d="M100 30v160M100 76l28-22M100 76 72 54M100 112l34-24M100 112 66 88M100 146l26-20M100 146l-26-20" stroke="${c[1]}" stroke-width="5"/></g>`],
  ["Night in town", (c, n) => `<rect width="200" height="200" fill="${c[2]}"/><circle cx="${40 + (n % 6) * 22}" cy="44" r="18" fill="${c[3]}"/><path d="M0 200V110h46v-34h50v54h36V92h68v108z" fill="${c[0]}"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${14 + i * 30}" y="${140 + ((i + n) % 3) * 16}" width="12" height="14" fill="${c[1]}"/>`).join("")}`],
  ["A sail", (c, n) => `<rect width="200" height="200" fill="${c[1]}"/><path d="M0 146h200v54H0z" fill="${c[0]}"/><path d="M${98 + (n % 3) * 6} 26v104H${40 + (n % 3) * 6}z" fill="${c[3]}"/><path d="M${106 + (n % 3) * 6} 44v86h44z" fill="${c[2]}"/><path d="M40 138h120l-20 24H62z" fill="${c[2]}"/>`],
];
const MONTHS: [string, number][] = [["May 2027", 17], ["April 2027", 26], ["March 2027", 21], ["February 2027", 14], ["January 2027", 24], ["December 2026", 33], ["November 2026", 16], ["October 2026", 28], ["September 2026", 31], ["August 2026", 44], ["July 2026", 38], ["June 2026", 26]];
let nth = 0;
const LIBRARY: PhotoGroup[] = MONTHS.map(([label, n], m) => ({
  label,
  photos: Array.from({ length: n }, (_, i) => {
    const k = nth++;
    const [alt, draw] = SCENE[(k * 5 + ((k * k) % 7) + m) % SCENE.length]!;
    return { id: `p${k}`, alt: `${alt}, ${label}, photo ${i + 1}`, src: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200">${draw(PAL[(k * 3 + (k % 5) + m * 2) % PAL.length]!, k)}</svg>`)}` };
  }),
}));

const VARIANTS = ["default", "dark", "far", "two"] as const;
export function PhotoZoomDemo() {
  const tile = useContext(DemoTile);
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const look: Partial<PhotoZoomProps> = v === "dark" ? { ink: "#ffffff", paper: "#0c0c0e", defaultLevel: 0 } : v === "far" ? { defaultLevel: 3 } : v === "two" ? { gap: 0, defaultLevel: 1, levels: [{ label: "Large", columns: 5, narrow: 3 }, { label: "Small", columns: 14, narrow: 8 }] } : {};
  return (
    <DemoMain style={{ fontFamily: SANS }}>
      <PhotoZoom key={v} groups={LIBRARY} label="Library" height={tile ? "var(--tile)" : "100svh"} {...look} />
    </DemoMain>
  );
}
