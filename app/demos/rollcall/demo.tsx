"use client";

import { PORTRAITS } from "@/lib/demo-stills";
import { useVariant } from "@/lib/use-variant";
import { RollCall } from "@/registry/rollcall/rollcall";

/* eslint-disable @next/next/no-img-element */
const NAMES = "Ana R.,Ben O.,Cleo M.,Dan W.,Eli S.,Finn K.,Greta L.,Hugo P.,Ida N.,Jonas B.,Kaya T.,Leo F.,Mina D.,Noah G.,Olga V.,Paul H.,Rosa C.,Sam Y.,Tilda E.,Uwe Z.,Vera J.,Will A.,Xenia U.,Yann Q.,Zoe I.".split(",");
const crew = (from: number) => NAMES.map((_, i) => ({ name: NAMES[(i + from) % 25]!, photo: <img src={PORTRAITS[(i * 7 + from) % 24]} alt="" /> }));
const TEAMS = [{ name: "ARCHITECTS", people: crew(0) }, { name: "INTERIORS", people: crew(9) }, { name: "WORKSHOP", people: crew(4) }];

const VARIANTS = ["default", "dark", "one", "warm"] as const;
const PAGE = {"default":"#000000","dark":"#14213d","one":"#000000","warm":"#4a150b"};
const LOOK = { default: {}, dark: { ink: "#ffffff", paper: "#14213d" }, one: {}, warm: { ink: "#fff1d6", paper: "#4a150b" } };

export function RollCallDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <main style={{ minHeight: "100vh", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}><RollCall key={v} teams={v === "one" ? [{ name: "EVERYONE", people: crew(3) }] : TEAMS} {...LOOK[v]} /></main>;
}
