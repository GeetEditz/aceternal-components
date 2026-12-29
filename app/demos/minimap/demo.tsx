"use client";

import { type ReactNode } from "react";
import { STILLS } from "@/lib/demo-stills";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Minimap } from "@/registry/minimap/minimap";

/* eslint-disable @next/next/no-img-element */
const Shot = ({ n }: { n: number }) => <img src={STILLS[n]!.src} alt={STILLS[n]!.title} draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />;const hi = { background: "#ffe45c", color: "#111113", padding: "1px 3px" };
const LOG: [string, ReactNode[]][] = [
  ["Leaving", ["We cast off a little after five, with the tide and no wind at all. The engine ran for an hour and then we shut it down and drifted, because nobody wanted to be the one to break the quiet.", <>By seven there was a breeze from the south west. <mark style={hi}>We passed the last buoy at 7:40</mark> and set the course for the islands.</>, "Breakfast was bread, an orange each, and coffee that tasted of the pan."]],
  ["The first night", ["The watch changed every three hours. You learn quickly to sleep in your clothes, and to put your boots where your feet will find them.", "At two in the morning a ship went by, lit up like a street. It took twenty minutes to pass and it never knew we were there.", <><mark style={hi}>The wind rose to 24 knots before dawn.</mark> We took in a reef by torchlight, badly, and did it again properly when the sun came up.</>]],
  ["Fog", ["It came down in a few minutes. One moment there was a horizon and then there was only the bow, and then not even that.", "We sounded the horn every two minutes and listened. Fog makes everything close. We heard birds, and once somebody laughing.", <>When it lifted we were four miles from where we thought we were. <mark style={hi}>Check the compass against the lamp.</mark></>, "Nobody spoke much until lunch."]],
  ["Repairs", ["The pump had been making a noise like a small dog. It turned out to be a small hose, split along its length.", "We mended it with tape and a jar lid. It held for the rest of the trip, and it is holding now.", "In the afternoon we dried the sails on deck and everybody washed something."]],
  ["Land", [<>The islands are lower than you expect. <mark style={hi}>First sight at 11:15 on the sixth day</mark>, a grey line that did not move when the waves did.</>, "The harbour master came out in slippers to take our rope. He asked where we had come from, and when we told him, he said it was a nice day for it.", "We slept for eleven hours. The bed kept rolling all night."]],
];
const Log = () => <div style={{ padding: "4px 6px 60px 2px", fontSize: 19, lineHeight: 1.6 }}><b style={{ display: "block", fontSize: "clamp(38px,6vw,60px)", lineHeight: 1, letterSpacing: "-.055em", margin: "8px 0 26px" }}>Six days to the islands</b>{LOG.map(([h, ps], i) => <div key={h}><b style={{ display: "block", fontSize: 30, letterSpacing: "-.045em", margin: "34px 0 10px" }}>{h}</b>{ps.map((p, j) => <span key={j} style={{ display: "block", marginBottom: 16 }}>{p}</span>)}{i % 2 === 0 ? <div style={{ height: 250, borderRadius: 18, overflow: "hidden", margin: "22px 0" }}><Shot n={[0, 0, 4, 0, 5][i]!} /></div> : null}</div>)}</div>;

const VARIANTS = ["default", "dark", "plain", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","plain":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#ffc53d" }, plain: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#b8380e" } };

export function MinimapDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={820}><Minimap key={v} mark={v === "plain" ? undefined : "mark"} map={v === "plain" ? 90 : undefined} height={600} label="Six days to the islands" {...LOOK[v]}><Log /></Minimap></Stage>;
}
