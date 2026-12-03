"use client";

import { useEffect, useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Aura } from "@/registry/aura/aura";

const VARIANTS = ["default", "cool", "thinking", "light"] as const;

const COOL = ["#00d4ff", "#3b6cff", "#7b4dff", "#00ffa3", "#3b6cff"];

function Orb({ on }: { on: boolean }) {
  return <span className={`size-3 rounded-full bg-[conic-gradient(#3b6cff,#c13dff,#ff3d6e,#ff7a2f,#3b6cff)] ${on ? "animate-spin" : ""}`} />;
}

export function AuraDemo() {
  const v = useVariant(VARIANTS);
  const [on, setOn] = useState(true);
  const [busy, setBusy] = useState(false);

  // "thinking": a request runs for a few seconds; the glow shows while it does.
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 3200);
    return () => clearTimeout(t);
  }, [busy]);

  if (!v) return <div className="min-h-dvh bg-[#131313]" />;
  const light = v === "light";
  const btn = `flex items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold transition-transform active:scale-95 ${light ? "bg-neutral-900 text-white" : "bg-white text-black"}`;

  return (
    <main className={`flex min-h-dvh flex-col items-center justify-center gap-5 ${light ? "bg-[#f6f5f1] text-neutral-500" : "bg-[#131313] text-neutral-500"}`}>
      {v === "thinking" ? (
        <>
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase">Glows while the answer is on its way</p>
          <button type="button" onClick={() => setBusy(true)} disabled={busy} className={btn}>
            <Orb on={busy} />
            {busy ? "Thinking…" : "Summarise my inbox"}
          </button>
          <Aura active={busy} sound={false} />
        </>
      ) : (
        <>
          <p className="font-mono text-[11px] tracking-[0.18em] uppercase">Turn your sound on</p>
          <button type="button" aria-pressed={on} onClick={() => setOn((o) => !o)} className={btn}>
            <Orb on={on} />
            {on ? "Listening… tap to stop" : "Ask the assistant"}
          </button>
          <Aura active={on} colors={v === "cool" ? COOL : undefined} spread={light ? 70 : 60} />
        </>
      )}
    </main>
  );
}
