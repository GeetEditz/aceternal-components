"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Nearby, type NearbyPerson } from "@/registry/nearby/nearby";

const face = (skin: string, hair: string, top: string, long?: boolean) => <svg viewBox="0 0 60 60" aria-hidden><rect width="60" height="60" fill={top} /><path d="M8 62c2-18 42-18 44 0z" fill="#fff" />{long ? <path d="M13 46V26a17 17 0 0 1 34 0v20z" fill={hair} /> : null}<rect x="25" y="36" width="10" height="12" fill={skin} /><circle cx="30" cy="28" r="12.500" fill={skin} /><path d="M16.500 27c0-22 27-22 27 0-5-1-8-4-10-8-3 5-9 8-17 8z" fill={hair} /><circle cx="25.500" cy="29" r="1.500" fill="#1a1410" /><circle cx="34.500" cy="29" r="1.500" fill="#1a1410" /><path d="M26 34.500q4 3 8 0" stroke="#1a1410" strokeWidth="1.600" fill="none" strokeLinecap="round" /></svg>;
const FACES = { ana: face("#f0bd95", "#4b2a17", "#ffb3c7", true), ben: face("#8a5a3c", "#17120f", "#8fc1ff"), cleo: face("#d99a6c", "#c2420c", "#a6e3bd", true), dan: face("#f6d0ad", "#e0a83a", "#cdb9ff"), eli: face("#6f4630", "#17120f", "#ffd98a", true), finn: face("#f0bd95", "#7a4a26", "#9fe0ea") };
const CLOSE: NearbyPerson[] = [["ana", "Ana", "Phone", "#d31c5b"], ["ben", "Ben", "Laptop", "#1f3bff"], ["cleo", "Cleo", "Phone", "#0b7a50"], ["dan", "Dan", "Tablet", "#7a2bd0"], ["eli", "Eli", "Phone", "#c2570c"], ["finn", "Finn", "Laptop", "#0a7f86"]].map(([id, name, note, color]) => ({ id: id!, name: name!, note, color: color!, face: FACES[id as keyof typeof FACES] }));
const Photo = () => <svg viewBox="0 0 60 60" aria-hidden><rect width="60" height="60" fill="#8fd3f2" /><circle cx="42" cy="18" r="8" fill="#ffd21f" /><path d="M0 60V42l16-16 14 14 10-9 20 18v11z" fill="#0b7a50" /></svg>;
const slowly = (id: string, report: (n: number) => void) => new Promise<void>((ok, no) => { let n = 0; const t = setInterval(() => { n += 0.04 + ((n * 7) % 0.05); report(n); if (id === "finn" && n > 0.6) { clearInterval(t); no(new Error("left")); } else if (n >= 1) { clearInterval(t); ok(); } }, 90); });
const PHOTO = { name: "Lake in May", preview: <Photo /> };


const VARIANTS = ["default", "dark", "few", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","few":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#8ea2ff" }, few: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function NearbyDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={760}><Nearby key={v} people={v === "few" ? CLOSE.slice(0, 3) : CLOSE} file={PHOTO} onSend={slowly} height={v === "few" ? 420 : 560} {...LOOK[v]} /></Stage>;
}
