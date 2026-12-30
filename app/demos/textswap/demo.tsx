"use client";

import { useContext } from "react";

import { Stage } from "@/lib/demo-stage";
import { DemoTile } from "@/lib/demo-tile";
import { useVariant } from "@/lib/use-variant";
import { TextSwap } from "@/registry/textswap/textswap";

const VARIANTS = ["default", "dark", "parts", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#09090b", parts: "#e9eefc", warm: "#ffc928" };
const words = (list: string) => list.split(", ").map((w) => <span key={w}>{w}</span>);
const STATES = [["#d97706", "Cutting"], ["#2563eb", "Sewing"], ["#7c3aed", "Pressing the seams"], ["#16803c", "Ready"]];

export function TextSwapDemo() {
  const v = useVariant(VARIANTS);
  const tile = useContext(DemoTile);
  if (!v) return null;
  const big = { margin: 0, fontSize: tile ? 34 : "clamp(2.5rem, 7.2vw, 6rem)", lineHeight: 1.04, fontWeight: 700, letterSpacing: "-.055em", textAlign: "center" } as const;
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={1200}>
      {v === "default" ? <p style={big}>A table for <TextSwap style={{ color: "#e8421c" }}>{words("two, the family, twelve, a first date, one")}</TextSwap>, tonight</p> : null}
      {v === "dark" ? <p style={{ margin: 0, fontSize: 24, fontWeight: 500, letterSpacing: "-.02em", textAlign: "center", color: "#a1a1aa" }}>Your order is <TextSwap interval={1.6} style={{ color: "#fafafa" }}>{words("being chopped, in the pan, plated, on its way")}</TextSwap></p> : null}
      {v === "parts" ? (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "16px 24px", borderRadius: 32, background: "#fff", fontSize: 20, fontWeight: 600, letterSpacing: "-.02em" }}>
            <TextSwap label="Being made">
              {STATES.map(([c, t]) => <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 12 }}><i style={{ width: 12, height: 12, borderRadius: 6, background: c }} />{t}</span>)}
            </TextSwap>
          </div>
        </div>
      ) : null}
      {v === "warm" ? <p style={{ ...big, color: "#1b1340" }}>Good in <TextSwap interval={1.2}>{words("rain, snow, a gale, mud, every weather")}</TextSwap></p> : null}
    </Stage>
  );
}
