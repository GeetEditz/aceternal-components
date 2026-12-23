"use client";

import { useVariant } from "@/lib/use-variant";
import { Dropzone } from "@/registry/dropzone/dropzone";

const VARIANTS = ["default", "images", "failing", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const send = (file: File, progress: (part: number) => void, signal: AbortSignal) =>
  new Promise<void>((done) => {
    let part = 0;
    const timer = setInterval(() => {
      part += 0.05 + Math.random() * 0.09;
      progress(part);
      if (part >= 1 || signal.aborted) {
        clearInterval(timer);
        done();
      }
    }, 130);
  });
const tried = new Set<File>();
const unreliable = async (file: File, progress: (part: number) => void, signal: AbortSignal) => {
  if (tried.has(file)) return send(file, progress, signal);
  tried.add(file);
  progress(0.4);
  await new Promise((r) => setTimeout(r, 900));
  throw new Error("Lost connection");
};
const MAX = { maxWidth: 480, margin: "0 auto" };

export function DropzoneDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#18181b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Dropzone upload={send} maxSize={50e6} note="or click to choose, up to 50 MB" style={MAX} /> : null}
      {v === "images" ? <Dropzone upload={send} accept="image/*" title="Drop pictures here" style={MAX} /> : null}
      {v === "failing" ? <Dropzone upload={unreliable} style={MAX} /> : null}
      {v === "dark" ? <Dropzone ink="#f4f4f5" paper="#18181b" danger="#ff7a6b" upload={send} style={MAX} /> : null}
    </main>
  );
}
