"use client";

import { useEffect, useState } from "react";
import { ART } from "@/lib/demo-covers";
import { Stage, StageButton } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Ride, type RideProps } from "@/registry/ride/ride";

const ROUTE: [number, number][] = [[70, 350], [70, 270], [190, 270], [190, 170], [330, 170], [330, 90], [470, 90], [520, 60]];
const STREETS = ["M-100 270H700", "M-100 170H700", "M-100 90H470L700-46", "M-100 350H700", "M70-100V520", "M190-100V520", "M330-100V520", "M470-100V520", "M560-100V520", "M-100 440L330 170", "M-40-100V520", "M-100 10H700"];
const AREAS = [{ path: "M200 180h120v80H200z", color: "#cfe6c4" }, { path: "M340 180h120v160H340z", color: "#cfe6c4" }, { path: "M-200 400C100 380 300 460 800 380V700H-200z", color: "#bcd7f5" }, { path: "M80 100h100v60H80zM340 20h50v60h-50zM400 20h60v60h-60zM80 180h40v80H80zM480 100h70v60h-70zM200 20h60v60h-60zM270 100h50v60h-50zM80 280h100v60H80z", color: "#dcdce2" }];
const NIGHT = AREAS.map((a, i) => ({ ...a, color: ["#1f3d2b", "#1f3d2b", "#1b3350", "#2c2c32"][i]! }));
function Kept({ start, ...look }: { start: number } & Partial<RideProps>) {
  const [p, set] = useState(start);
  useEffect(() => { const t = setInterval(() => set((q) => Math.min(1, q + 0.03)), 700); return () => clearInterval(t); }, []);
  return <><Ride route={ROUTE} streets={STREETS} areas={AREAS} progress={p} minutes={12} stops={[{ at: 0, text: "Mila has your parcel" }, { at: 0.35, text: "Two more stops before you" }, { at: 0.7, text: "Mila is on your street soon" }]} doneText="Mila is at the door" driver={{ name: "Mila", note: "White van", plate: "284 TKR", photo: ART.sun }} {...look} /><StageButton onClick={() => set(0)}>Drive again</StageButton></>;
}

const VARIANTS = ["default", "dark", "near", "warm"] as const;
const PAGE = {"default":"#e4e4e9","dark":"#2a2a2f","near":"#e4e4e9","warm":"#d9cdb4"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214", accent: "#5b74ff" }, near: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc", accent: "#c2350c" } };

export function RideDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={460}><Kept key={v} start={v === "near" ? 0.72 : 0.04} {...LOOK[v]} {...(v === "dark" ? { areas: NIGHT } : {})} /></Stage>;
}
