"use client";

import { STILLS } from "@/lib/demo-stills";
import { useVariant } from "@/lib/use-variant";
import { Updraft } from "@/registry/updraft/updraft";

/* eslint-disable @next/next/no-img-element */
const pics = Array.from({ length: 21 }, (_, i) => <img key={i} src={STILLS[(i * 5 + 1) % STILLS.length]!.src} alt="" />);

const VARIANTS = ["default", "dark", "twice", "warm"] as const;
const PAGE = {"default":"#111111","dark":"#14213d","twice":"#111111","warm":"#74210f"};
const LOOK = { default: {}, dark: { ink: "#ffffff", paper: "#14213d" }, twice: { turns: 2 }, warm: { ink: "#fff1d6", paper: "#74210f" } };

export function UpdraftDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <main style={{ minHeight: "100vh", background: PAGE[v], fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}><Updraft key={v} items={pics} title={"BEHIND\nTHE SCENES"} {...LOOK[v]}>{v === "twice" ? null : <a href="#top" style={{ display: "inline-block", padding: "10px 0", color: "inherit", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 5 }}>See all pictures</a>}</Updraft></main>;
}
