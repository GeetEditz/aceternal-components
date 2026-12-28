"use client";

import { useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Trim, type TrimProps } from "@/registry/trim/trim";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const film = (t: number) => { const k = t / 24, x = 60 + k * 520, y = 210 - Math.sin(k * Math.PI) * 150, mix = (a: number[], b: number[], f: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * f)).join(",")})`, day = Math.sin(k * Math.PI), wheel = t * 260, bx = -80 + ((t * 62) % 800);
  return <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice"><rect width="640" height="360" fill={mix([255, 138, 92], [122, 199, 236], day)} /><circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="30" fill={mix([255, 226, 150], [255, 250, 225], day)} /><path d="M0 230l90-60 80 44 110-96 120 104 80-46 160 80v104H0z" fill={mix([112, 52, 84], [74, 130, 160], day)} /><path d={`M0 270q160-40 320-14t320-10v114H0z`} fill={mix([64, 34, 62], [58, 140, 92], day)} />{range(6).map((i) => { const u = (((i * 150 - t * 90) % 900) + 900) % 900 - 100; return <path key={i} d={`M${u.toFixed(1)} 300l22-70 22 70z`} fill={mix([38, 20, 44], [28, 92, 62], day)} />; })}<rect y="298" width="640" height="62" fill="#26262c" />{range(8).map((i) => <rect key={i} x={((((i * 100 - t * 190) % 800) + 800) % 800 - 80).toFixed(1)} y="327" width="46" height="5" rx="2" fill="#fff" opacity=".7" />)}<g transform={`translate(${bx.toFixed(1)} ${(284 + Math.sin(t * 9) * 1.2).toFixed(1)})`}><path d="M0 0l14-3 14-22h40l18 22 20 5v18H-4z" fill="#e5273a" /><path d="M20-2l11-17h15V-2zM50-19h15l13 17H50z" fill="#ffe9d6" />{[18, 82].map((c) => <g key={c} transform={`translate(${c} 20) rotate(${wheel.toFixed(0)})`}><circle r="11" fill="#111113" /><circle r="5" fill="#fff" /><path d="M0-10V10M-10 0H10" stroke="#111113" strokeWidth="2" /></g>)}</g></svg>; };

function Kept(p: Partial<TrimProps>) { const [v, setV] = useState<[number, number]>([5, 15.5]); return <Trim {...p} frame={film} length={24} value={v} onChange={setV} onSave={() => {}} />; }

const VARIANTS = ["default", "dark", "wide", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","wide":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, wide: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function TrimDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={600}><Kept key={v} ratio={v === "wide" ? 2.35 : undefined} {...LOOK[v]} /></Stage>;
}
