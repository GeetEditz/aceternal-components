"use client";

import { useState, type CSSProperties } from "react";
import { useVariant } from "@/lib/use-variant";
import { Searchbar, type SearchbarProps, type SearchField } from "@/registry/searchbar/searchbar";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";
/* ---------- Searchbar ---------- */
const PLACES = [
  ["Lisbon", "Hills, tiles and trams", "#ffd23f", "M8 34V22l8-8 8 8v12M24 34V16l8-6 8 6v18"],
  ["Kyoto", "Temples and quiet streets", "#ff8f73", "M8 14h32M12 20h24M15 14v24M33 14v24"],
  ["Oslo", "Forest behind, fjord in front", "#9ad4ff", "M6 36l12-22 8 14 5-8 11 16z"],
  ["Marrakesh", "Gardens inside the walls", "#c9f24b", "M12 38V24a12 12 0 0 1 24 0v14M20 38V27a4 4 0 0 1 8 0v11"],
] as const;
const hot: CSSProperties = { all: "unset", boxSizing: "border-box", cursor: "pointer" };
const DAY = (d: number) => `${d} May`;
const SOFT = "color-mix(in srgb,currentColor 10%,transparent)";
type Look = Partial<SearchbarProps> & { keep?: string[] };
function Trip({ keep, ink = "#0c0c0e", paper = "#ffffff", ...look }: Look) {
  const [place, setPlace] = useState("");
  const [days, setDays] = useState<[number, number | null] | null>(null);
  const [who, setWho] = useState({ Adults: 0, Children: 0, Pets: 0 });
  const guests = who.Adults + who.Children;
  const nights = days?.[1] ? `${days[0]} to ${DAY(days[1])}` : days ? DAY(days[0]) : "";
  return (
    <Searchbar
      ink={ink}
      paper={paper}
      {...look}
      label="Find a house"
      fields={([
        {
          id: "where", label: "Where", placeholder: "Any city", value: place, onClear: () => setPlace(""), grow: 1.25, width: 400,
          panel: ({ next }) => (
            <div style={{ padding: 14 }}>
              {PLACES.map(([name, text, bg, d]) => (
                <button key={name} type="button" className="lab-row" aria-pressed={place === name} style={{ ...hot, display: "flex", width: "100%", alignItems: "center", gap: 16, padding: 10, borderRadius: 18 }} onClick={() => { setPlace(name); next(); }}>
                  <svg width="52" height="52" viewBox="0 0 48 48" style={{ background: bg, borderRadius: 14, flex: "none" }} fill="none" stroke="#111" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>
                  <span><strong style={{ display: "block", fontWeight: 600, fontSize: 16 }}>{name}</strong><span style={{ opacity: 0.64 }}>{text}</span></span>
                </button>
              ))}
            </div>
          ),
        },
        {
          id: "when", label: "When", placeholder: "Any week", value: nights, onClear: () => setDays(null), width: 440,
          panel: ({ next }) => (
            <div style={{ padding: "24px clamp(12px, 5%, 28px) 26px" }}>
              <strong style={{ display: "block", textAlign: "center", fontWeight: 600, fontSize: 17, marginBottom: 14 }}>May 2027</strong>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 4 }}>
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} style={{ textAlign: "center", fontSize: 13, opacity: 0.6, paddingBottom: 6 }}>{d}</span>)}
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                  const a = days?.[0], b = days?.[1];
                  const edge = d === a || d === b;
                  const mid = !!(a && b && d >= a && d <= b);
                  return (
                    <button key={d} type="button" aria-label={DAY(d)} aria-pressed={edge || mid} className={edge ? undefined : "lab-day"} style={{ ...hot, gridColumnStart: d === 1 ? 6 : undefined, height: 44, display: "grid", placeItems: "center", fontWeight: 500, background: mid ? (d === a ? `linear-gradient(90deg,transparent 50%,${SOFT} 50%)` : d === b ? `linear-gradient(90deg,${SOFT} 50%,transparent 50%)` : SOFT) : undefined }}
                      onClick={() => { if (a && !b && d > a) { setDays([a, d]); next(); } else setDays([d, null]); }}>
                      <span style={{ width: 44, height: 44, borderRadius: "50%", display: "grid", placeItems: "center", background: edge ? ink : undefined, color: edge ? paper : undefined }}>{d}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ),
        },
        {
          id: "who", label: "Who", placeholder: "Add guests", value: guests ? `${guests} ${guests === 1 ? "guest" : "guests"}${who.Pets ? `, ${who.Pets} ${who.Pets === 1 ? "pet" : "pets"}` : ""}` : "", onClear: () => setWho({ Adults: 0, Children: 0, Pets: 0 }), grow: 1.15, width: 380,
          panel: () => (
            <div style={{ padding: "12px 28px" }}>
              {(["Adults", "Children", "Pets"] as const).map((k, i) => (
                <div key={k} style={{ display: "flex", alignItems: "center", padding: "16px 0", borderTop: i ? "1px solid color-mix(in srgb,currentColor 14%,transparent)" : undefined }}>
                  <strong style={{ order: -2, flex: 1, fontWeight: 600, fontSize: 16 }}>{k}</strong>
                  {[-1, 1].map((by) => (
                    <button key={by} type="button" className="lab-day" disabled={by < 0 && !who[k]} aria-label={by < 0 ? `Fewer ${k.toLowerCase()}` : `More ${k.toLowerCase()}`} style={{ ...hot, order: by, width: 44, height: 44, borderRadius: "50%", display: "grid", placeItems: "center", boxShadow: "inset 0 0 0 1.5px color-mix(in srgb,currentColor 30%,transparent)", opacity: by < 0 && !who[k] ? 0.35 : 1 }} onClick={() => setWho((w) => ({ ...w, [k]: Math.max(0, w[k] + by) }))}>
                      <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={by < 0 ? "M2 7h10" : "M2 7h10M7 2v10"} /></svg>
                    </button>
                  ))}
                  <span aria-live="polite" style={{ width: 44, textAlign: "center", fontVariantNumeric: "tabular-nums", fontWeight: 500 }}>{who[k]}</span>
                </div>
              ))}
            </div>
          ),
        },
      ] satisfies SearchField[] as SearchField[]).filter((f) => !keep || keep.includes(f.id))}
    />
  );
}

const VARIANTS = ["default", "dark", "two", "narrow"] as const;
export function SearchbarDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "dark";
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", padding: "clamp(24px, 9vh, 96px) 16px 48px", background: dark ? "#0c0c0e" : "#f4f4f5", color: dark ? "#f4f4f5" : "#0c0c0e", fontFamily: SANS }}>
      <style>{`.lab-row:hover,.lab-row[aria-pressed=true],.lab-day:hover:not(:disabled){background-color:color-mix(in srgb,currentColor 8%,transparent)!important}.lab-day:hover{border-radius:50%}.lab-row:focus-visible,.lab-day:focus-visible{outline:3px solid currentColor!important;outline-offset:-2px}`}</style>
      <div style={{ width: `min(${v === "narrow" ? 420 : v === "two" ? 660 : 860}px, 100%)`, margin: "0 auto" }}>
        {dark ? <Trip ink="#f4f4f5" paper="#232327" /> : v === "two" ? <Trip keep={["where", "who"]} accent="#ff5a2e" accentInk="#111111" searchText="Find a table" label="Find a table" /> : <Trip />}
      </div>
    </main>
  );
}
