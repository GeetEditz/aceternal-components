"use client";

import { useVariant } from "@/lib/use-variant";
import { Filters } from "@/registry/filters/filters";

const VARIANTS = ["default", "chosen", "list", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const TEAM: Record<string, [string, string]> = { design: ["#d9d4ff", "Design"], build: ["#1d3bff", "Engineering"], sales: ["#c9f24b", "Sales"], care: ["#ff5b2e", "Support"] };
const CITY: Record<string, string> = { lisbon: "Lisbon", oslo: "Oslo", seoul: "Seoul", home: "From home" };
const JOBS = ([["Product designer", "design", ["lisbon", "home"], "full"], ["Frontend engineer", "build", ["home"], "full"], ["Type designer", "design", ["oslo"], "part"], ["Platform engineer", "build", ["seoul", "home"], "full"], ["Account manager", "sales", ["oslo"], "full"], ["Support lead", "care", ["lisbon"], "full"], ["Night support", "care", ["home"], "part"], ["Data engineer", "build", ["lisbon"], "full"], ["Partner manager", "sales", ["seoul"], "full"], ["Illustrator", "design", ["home"], "contract"], ["Mobile engineer", "build", ["oslo", "seoul"], "contract"], ["Sales assistant", "sales", ["lisbon"], "part"]] as const).map(([title, team, city, kind]) => ({ id: title, title, is: { team, city: [...city], kind } }));
const KIND: Record<string, string> = { full: "Full time", part: "Part time", contract: "Contract" };
const opts = (o: Record<string, string>) => Object.entries(o).map(([id, label]) => ({ id, label }));
const GROUPS = [{ id: "team", title: "Team", options: opts(Object.fromEntries(Object.entries(TEAM).map(([k, v]) => [k, v[1]]))) }, { id: "city", title: "Place", options: opts(CITY) }, { id: "kind", title: "Hours", options: opts(KIND) }];

const card = (j: (typeof JOBS)[number]) => (
  <a href="#job" onClick={(e) => e.preventDefault()} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 132, boxSizing: "border-box", padding: 18, borderRadius: 20, background: TEAM[j.is.team]![0], color: j.is.team === "build" ? "#fff" : "#111113", textDecoration: "none" }}>
    <strong style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>{j.title}</strong>
    <span style={{ fontSize: 15 }}>{j.is.city.map((c) => CITY[c]).join(" or ")}<br />{KIND[j.is.kind]}</span>
  </a>
);
const line = (j: (typeof JOBS)[number]) => (
  <a href="#job" onClick={(e) => e.preventDefault()} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 14px", padding: "16px 18px", borderRadius: 16, background: "#ececef", color: "#111113", textDecoration: "none" }}>
    <strong style={{ flex: "1 1 200px", fontSize: 18, fontWeight: 550 }}>{j.title}</strong>
    <span style={{ fontSize: 15 }}>{j.is.city.map((c) => CITY[c]).join(" or ")}, {KIND[j.is.kind]!.toLowerCase()}</span>
  </a>
);
const ALL = { groups: GROUPS, items: JOBS, words: ["job", "jobs"] as [string, string], style: { maxWidth: 1080, margin: "0 auto" } };

export function FiltersDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Filters {...ALL}>{card}</Filters> : null}
      {v === "chosen" ? <Filters {...ALL} defaultPicked={{ city: ["home"] }}>{card}</Filters> : null}
      {v === "list" ? <Filters {...ALL} min={1200}>{line}</Filters> : null}
      {v === "dark" ? <Filters {...ALL} ink="#f4f4f5" paper="#09090b" accent="#c9f24b" accentInk="#111113">{card}</Filters> : null}
    </main>
  );
}
