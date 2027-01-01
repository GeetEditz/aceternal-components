"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Vellum, type VellumPiece } from "@/registry/vellum/vellum";

const img = (n: string, at = "50% 50%") => <div style={{ position: "absolute", inset: 0, background: `url(/prints/${n}.jpg) ${at}/cover` }} />;
const CARD = <><div style={{ position: "absolute", left: "4%", right: "4%", top: "30%", bottom: "6%" }}>{img("pool", "50% 60%")}</div><div style={{ position: "absolute", left: "4%", top: "6%", fontSize: "7.6cqw", lineHeight: 0.96, fontWeight: 680, letterSpacing: "-.055em", color: "#b3182c" }}>First swim of the year</div><div style={{ position: "absolute", left: "4.3%", top: "21%", fontSize: "2.500cqw", fontWeight: 520 }}>1 January 2027, seven in the morning</div></>;
const PIECES: VellumPiece[] = [
  { kind: "stamp", x: 17, y: 99, w: 20, h: 42, turn: -4, children: img("pool", "20% 30%") },
  { kind: "stamp", x: 43, y: 92, w: 24, h: 20, turn: 5, children: img("stairs", "60% 40%") },
  { kind: "stamp", x: 42, y: 115, w: 20, h: 16, turn: -3, children: img("dunes") },
  { kind: "stamp", x: 20, y: 131, w: 16, h: 16, turn: 5, children: img("moon", "70% 20%") },
  { kind: "tag", x: 78, y: 106, w: 25, h: 62, turn: 13, children: <div style={{ padding: "34% 12% 0", fontSize: "5cqw", lineHeight: 1, fontWeight: 680, letterSpacing: "-.05em", color: "#b3182c" }}>Bring a towel<div style={{ marginTop: "12%", fontSize: "2.600cqw", lineHeight: 1.25, fontWeight: 520, letterSpacing: "-.02em", color: "#1b1a18" }}>We bring the soup. Lane four is ours until nine.</div><div style={{ position: "absolute", left: "9%", right: "9%", bottom: "5%", height: "36%" }}>{img("pool", "80% 90%")}</div></div> },
];
const DESERT = <><div style={{ position: "absolute", inset: 0 }}>{img("dunes", "50% 70%")}</div><div style={{ position: "absolute", left: "5%", top: "7%", fontSize: "7.6cqw", lineHeight: 0.96, fontWeight: 680, letterSpacing: "-.055em", color: "#3c2208" }}>Wrong turn,<br />right view</div></>;
const ROAD: VellumPiece[] = [
  { kind: "stamp", x: 24, y: 96, w: 32, h: 24, turn: -5, children: img("arches", "40% 50%") },
  { kind: "stamp", x: 64, y: 104, w: 24, h: 34, turn: 6, children: img("chair", "60% 50%") },
  { kind: "stamp", x: 30, y: 124, w: 20, h: 20, turn: 3, children: img("moon", "70% 20%") },
];
const INVITE = <div style={{ position: "absolute", inset: 0, padding: "7% 6%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between" }}><b style={{ fontSize: "11cqw", lineHeight: 0.92, fontWeight: 660, letterSpacing: "-.06em" }}>Supper<br />at Ada’s</b><span style={{ fontSize: "3.300cqw", lineHeight: 1.35, fontWeight: 520, letterSpacing: "-.02em" }}>Sunday 28 February, seven o’clock.<br />Two doors down, knock twice.</span></div>;

const VARIANTS = ["default", "colour", "card", "open"] as const;
const PAGE = { default: "#1b1d1a", colour: "#3a2417", card: "#15213a", open: "#1b1d1a" };

export function VellumDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={PAGE[v]} dark width={460}>
      {v === "default" ? <Vellum seal="27" card={CARD} pieces={PIECES} /> : null}
      {v === "colour" ? <Vellum seal="M" color="#c8660f" card={DESERT} pieces={ROAD} /> : null}
      {v === "card" ? <Vellum seal="A" color="#3557c8" card={INVITE} /> : null}
      {v === "open" ? <Vellum defaultOpen seal="27" card={CARD} pieces={PIECES} /> : null}
    </Stage>
  );
}
