"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { PriceMap, type MapPlace } from "@/registry/pricemap/pricemap";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const TOWN = <>
  <rect width="100" height="70" fill="#f0ede4" /><path d="M0 52c16-8 24 4 40-1s22-14 36-9 16 8 24 5v23H0z" fill="#9ed3e8" />
  <path d="M8 8h22v15H8zM62 24l20-5 5 14-19 5z" fill="#c9e2b4" /><path d="M40 6l14-3 3 10-14 3z" fill="#c9e2b4" />
  <g stroke="#fff" strokeLinecap="round" fill="none"><path d="M-2 30C20 24 40 34 60 27S90 14 104 16M34-2c4 18-2 30 2 53M70-2c-4 16 4 28 2 45M-2 44C10 38 24 44 36 38" strokeWidth="2.200" /><path d="M14-2v32M24 27l2 22M50-2l4 32M54 30l-2 21M84-2l-2 20M88 17l4 27M0 14h34M34 18l36-6M72 40l26-12M34 40l38-6M0 4h33M44-2l3 32M62-2l2 28M8 30l2 13" strokeWidth="1" /></g>
  <g fill="#e2dccd">{range(46).map((i) => { const x = 2 + ((i * 37) % 94), y = 2 + ((i * 23) % 42); return <rect key={i} x={x} y={y} width={2 + (i % 3)} height={1.600 + (i % 2)} rx=".3" />; })}</g>
  <path d="M35 50l-1 9M72 43l1 14" stroke="#fff" strokeWidth="2.200" />
</>;
const NIGHT = <>
  <rect width="100" height="70" fill="#23262b" /><path d="M0 52c16-8 24 4 40-1s22-14 36-9 16 8 24 5v23H0z" fill="#173a52" />
  <path d="M8 8h22v15H8zM62 24l20-5 5 14-19 5z" fill="#2b4234" /><path d="M40 6l14-3 3 10-14 3z" fill="#2b4234" />
  <g stroke="#454b55" strokeLinecap="round" fill="none"><path d="M-2 30C20 24 40 34 60 27S90 14 104 16M34-2c4 18-2 30 2 53M70-2c-4 16 4 28 2 45M-2 44C10 38 24 44 36 38" strokeWidth="2.200" /><path d="M14-2v32M24 27l2 22M50-2l4 32M54 30l-2 21M84-2l-2 20M88 17l4 27M0 14h34M34 18l36-6M72 40l26-12M34 40l38-6M0 4h33M44-2l3 32M62-2l2 28M8 30l2 13" strokeWidth="1" /></g>
  <g fill="#32363d">{range(46).map((i) => { const x = 2 + ((i * 37) % 94), y = 2 + ((i * 23) % 42); return <rect key={i} x={x} y={y} width={2 + (i % 3)} height={1.600 + (i % 2)} rx=".3" />; })}</g>
  <path d="M35 50l-1 9M72 43l1 14" stroke="#454b55" strokeWidth="2.200" />
</>;
const room = (wall: string, floor: string, bed: string, lamp: string) => <svg viewBox="0 0 90 90" aria-hidden><rect width="90" height="90" fill={wall} /><rect y="64" width="90" height="26" fill={floor} /><rect x="52" y="12" width="26" height="28" rx="2" fill="#cfeaf7" /><path d="M65 12v28M52 26h26" stroke="#fff" strokeWidth="2.500" /><rect x="10" y="50" width="54" height="20" rx="5" fill={bed} /><rect x="13" y="43" width="20" height="13" rx="5" fill="#fff" /><path d="M22 0v14" stroke="#111113" strokeWidth="1.600" /><path d="M13 24l5-10h8l5 10z" fill={lamp} /></svg>;
const LOOKS = [room("#f7c9b6", "#8a4b2c", "#1f3bff", "#ffd21f"), room("#cfe3c4", "#6b4a34", "#e5273a", "#fff"), room("#c9d6ff", "#4c4030", "#ffb020", "#e5273a"), room("#ffe1a3", "#7a3b1d", "#0b7a50", "#111113")];
const NAMES = ["Room above the bakery", "Studio with a stove", "Boat shed", "Attic on Mill Street", "House with a pear tree", "The old print shop", "Garden room", "Flat by the bridge", "Tower room", "Loft at the market"];
const PLACES: MapPlace[] = ([[18, 12, 84], [21, 15, 92], [16, 18, 76], [26, 11, 110], [44, 20, 95], [47, 23, 128], [42, 25, 88], [50, 18, 140], [48, 27, 103], [40, 21, 79], [66, 12, 150], [70, 16, 134], [78, 30, 98], [82, 27, 119], [75, 33, 87], [60, 37, 165], [56, 40, 142], [22, 38, 69], [27, 41, 81], [12, 36, 72], [90, 38, 156], [93, 9, 108], [33, 32, 117], [36, 35, 99]] as [number, number, number][]).map(([x, y, price], i) => ({ id: `p${i}`, x, y, price, title: NAMES[i % 10]!, note: `${1 + (i % 4)} ${i % 4 ? "beds" : "bed"}, ${3 + ((i * 7) % 15)} minutes to the water`, photo: LOOKS[i % 4] }));


const VARIANTS = ["default", "dark", "low", "warm"] as const;
const PAGE = {"default":"#d9e6ea","dark":"#121214","low":"#d9e6ea","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#1c1c20" }, low: {}, warm: { ink: "#1d1a14", paper: "#fff8ea", accent: "#b8380e" } };

export function PriceMapDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={900}><PriceMap key={v} places={PLACES} map={v === "dark" ? NIGHT : TOWN} noun="homes" height={v === "low" ? 340 : 520} {...LOOK[v]} /></Stage>;
}
