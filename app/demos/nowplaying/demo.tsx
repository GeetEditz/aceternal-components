"use client";

import { ART } from "@/lib/demo-covers";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { NowPlaying, type NowPlayingProps, type Track } from "@/registry/nowplaying/nowplaying";

const TRACKS: Track[] = [
  { id: "a", title: "Low Tide", artist: "Harbour Four", art: ART.coast, color: "#7a2c12", seconds: 214 }, { id: "b", title: "Late Bus", artist: "The Lamps", art: ART.night, color: "#33285f", seconds: 187 },
  { id: "c", title: "Green Radio", artist: "Marlo", art: ART.wave, color: "#0b4d35", seconds: 246 }, { id: "d", title: "Rooms", artist: "Ina Vale", art: ART.rooms, color: "#16277d", seconds: 201 },
];
function Kept(p: Partial<NowPlayingProps>) {
  return (
    <NowPlaying tracks={TRACKS} height={660} {...p}>
      <div style={{ padding: "26px 18px" }}><h3 style={{ margin: "0 0 16px", fontSize: 32, letterSpacing: "-.045em" }}>For the evening</h3><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>{["steps", "dots", "paper", "sun", "door", "rooms"].map((k) => <div key={k}><div style={{ aspectRatio: 1, borderRadius: 14, overflow: "hidden", display: "grid" }}>{ART[k]}</div></div>)}</div></div>
    </NowPlaying>
  );
}

const VARIANTS = ["default", "dark", "open", "warm"] as const;
const PAGE = {"default":"#e4e4e9","dark":"#2a2a2f","open":"#e4e4e9","warm":"#d9cdb4"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, open: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function NowPlayingDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={390}><Kept key={v} defaultOpen={v === "open"} {...LOOK[v]} /></Stage>;
}
