"use client";

import { useEffect, useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { VoiceNote, type VoiceNoteProps } from "@/registry/voicenote/voicenote";

const VARIANTS = ["default", "lime", "simple", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* A short hummed melody, made here so that the page needs no file. */
function hum(seed: number) {
  const rate = 11025;
  const notes = [220, 262, 294, 262, 330, 294, 247, 220, 262, 330, 392, 330, 294, 262, 220].map((n) => n * (1 + seed * 0.12));
  const len = Math.floor(rate * 14);
  const v = new DataView(new ArrayBuffer(44 + len * 2));
  const w = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + len * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, len * 2, true);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / rate;
    const s = t * 3.1 + seed;
    const k = Math.floor(s);
    const f = s - k;
    const rest = (k * 7 + seed) % 11 > 8;
    const env = rest ? 0 : Math.sin(Math.PI * Math.min(1, f * 1.15)) ** 0.7 * (0.35 + 0.65 * Math.abs(Math.sin(k * 2.3 + seed)));
    ph += (2 * Math.PI * notes[k % notes.length]! * (1 + 0.006 * Math.sin(t * 32))) / rate;
    v.setInt16(44 + i * 2, (Math.sin(ph) + 0.4 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph)) * env * 9000, true);
  }
  return URL.createObjectURL(new Blob([v], { type: "audio/wav" }));
}
function Play({ two = false, ...look }: { two?: boolean } & Partial<VoiceNoteProps>) {
  const [src, setSrc] = useState<string[]>([]);
  useEffect(() => {
    const s = [hum(0), hum(3)];
    setSrc(s);
    return () => s.forEach((u) => URL.revokeObjectURL(u));
  }, []);
  return (
    <div style={{ display: "grid", gap: 10, width: "min(480px, 100%)", minHeight: 90 }}>
      {src[0] ? <VoiceNote title="Amara, 9:41" label="Voice note from Amara" {...look} src={src[0]} /> : null}
      {two && src[1] ? <VoiceNote {...look} title="Your answer" label="Your voice note" color="#c9f24b" colorInk="#111113" src={src[1]} /> : null}
    </div>
  );
}

export function VoiceNoteDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Play /> : null}
      {v === "lime" ? <Play color="#c9f24b" colorInk="#111113" ink="#f4f4f5" paper="#17171a" /> : null}
      {v === "simple" ? <Play speeds={[1]} color="#ff5b2e" colorInk="#111113" /> : null}
      {v === "dark" ? <Play two ink="#f4f4f5" paper="#18181b" /> : null}
    </main>
  );
}
