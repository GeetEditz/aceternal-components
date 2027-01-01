"use client";

import { DemoMain } from "@/lib/demo-tile";
import { useVariant } from "@/lib/use-variant";
import { Recto, type RectoPicture } from "@/registry/recto/recto";

const AROUND: RectoPicture[] = ([["red", -1.64, -1.19, 0.32, 0.38], ["arches", 0.04, -1.24, 0.28, 0.38, "20% 50%"], ["chrome", 0.97, -1.13, 0.18, 0.23], ["moon", 0.83, -0.92, 0.23, 0.36, "65% 30%"], ["chair", 1.66, -1.03, 0.33, 0.41], ["green", -0.68, -0.83, 0.3, 0.37], ["stairs", -1.18, -0.64, 0.18, 0.23, "62% 40%"], ["dunes", -1.57, -0.21, 0.22, 0.22], ["arches", 1.56, -0.32, 0.28, 0.42, "70% 50%"], ["red", -1.25, 0.58, 0.25, 0.45, "50% 90%"], ["moon", 1.35, 0.44, 0.28, 0.35, "30% 90%"], ["stairs", 0.87, 0.69, 0.18, 0.23, "95% 90%"], ["chair", -0.5, 0.98, 0.24, 0.31, "55% 60%"], ["pool", -1.7, 1.3, 0.34, 0.38], ["dunes", 1.77, 1.3, 0.32, 0.4, "80% 20%"]] as [string, number, number, number, number, string?][]).map(([n, x, y, w, h, at]) => ({ src: `/prints/${n}.jpg`, x, y, w, h, at }));
const BACK = { margin: 0, fontSize: 11.5, lineHeight: 1.42, fontWeight: 480, letterSpacing: "-.01em" } as const;
const FEW = [1, 5, 8, 9, 12].map((i) => AROUND[i]!);
const Words = ({ word, a, b }: { word: string; a: string; b: string }) => <><p style={BACK}>{a}</p><p style={{ ...BACK, margin: "16px 0", display: "flex", justifyContent: "space-between", opacity: 0.35 }} aria-hidden>{[...word].map((c, i) => <span key={i}>{c}</span>)}</p><p style={BACK}>{b}</p></>;
const STAIRS = <Words word="STAIRS" a="A room can be made of very little. Light, a wall, and something that does not belong there." b="These rooms were built on a table, lit with one lamp and photographed before lunch." />;

const VARIANTS = ["default", "open", "few", "wide"] as const;

export function RectoDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <DemoMain style={{ height: "var(--tile, 100vh)", background: "#fff", color: "#17171a", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "default" || v === "open" ? <Recto defaultOpen={v === "open"} src="/prints/stairs.jpg" alt="White stairs with a red ball" pictures={AROUND}>{STAIRS}</Recto> : null}
      {v === "few" ? <Recto dots={false} src="/prints/pool.jpg" alt="A pool with lanes, from above" pictures={FEW}><Words word="LANES" a="Seven in the morning, and lane four is still dry." b="Nobody was in the water, so nobody was asked to leave." /></Recto> : null}
      {v === "wide" ? <Recto width={380} ratio={1.4} src="/prints/dunes.jpg" alt="The edge of a dune" pictures={AROUND}><Words word="DUNES" a="It had moved by the next day." b="Wind does the drawing. All that is left to do is to wait for the sun to be low." /></Recto> : null}
    </DemoMain>
  );
}
