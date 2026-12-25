"use client";

import { useState } from "react";
import { useVariant } from "@/lib/use-variant";
import { Versions, type Version, type VersionsProps } from "@/registry/versions/versions";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Versions: a landing page being made ---------- */
type Look = { bg: string; ink: string; title: string; size: number; weight: number; sub?: string; button?: string; art?: 0 | 1 | 2 | 3; nav?: boolean; center?: boolean; serif?: boolean };
function Site({ bg, ink, title, size, weight, sub, button, art = 0, nav, center, serif }: Look) {
  return (
    <div style={{ containerType: "inline-size", height: "100%", background: bg, color: ink }}>
      <div style={{ position: "relative", height: "100%", overflow: "hidden", fontFamily: serif ? "Georgia, 'Times New Roman', serif" : undefined, textAlign: center ? "center" : undefined }}>
        <div style={{ display: "flex", gap: "3cqw", alignItems: "center", padding: "3cqw 4cqw", fontSize: "2cqw", fontWeight: 600, visibility: nav ? "visible" : "hidden" }}><span style={{ marginRight: "auto" }}>Nordlys Lamps</span><span>Lamps</span><span>Repairs</span><span>Shops</span></div>
        {art > 0 && (
          <svg viewBox="0 0 300 300" aria-hidden="true" style={{ position: "absolute", right: art === 1 ? "4%" : "2%", bottom: 0, height: art === 1 ? "56%" : "88%" }}>
            {art === 3 && <path d="M58 118 0 300h300L206 118z" fill="#ffd23f" />}
            <path d="M150 0v66" stroke={ink} strokeWidth="4" />
            <path d="M132 60h36l44 62H88z" fill={art === 1 ? ink : "#ff5a2e"} /><path d="M88 122h124v8H88z" fill={art === 1 ? ink : "#c93c16"} />
            {art > 1 && <circle cx="150" cy="134" r="17" fill="#fff6d8" />}
          </svg>
        )}
        <div style={{ position: "relative", padding: center ? "10cqw 8cqw" : nav ? "4cqw 4cqw" : "3cqw 4cqw", width: center || !art ? undefined : "62%" }}>
          <p style={{ margin: 0, fontSize: `${size}cqw`, fontWeight: weight, lineHeight: 1, letterSpacing: serif ? "-.02em" : "-.05em" }}>{title}</p>
          {sub && <p style={{ margin: "2.4cqw 0 0", fontSize: "2.3cqw", lineHeight: 1.4, maxWidth: center ? undefined : "38cqw" }}>{sub}</p>}
          {button && <span style={{ display: "inline-block", marginTop: "3cqw", padding: "1.5cqw 2.8cqw", borderRadius: "4cqw", fontSize: "2.1cqw", fontWeight: 600, background: ink, color: bg }}>{button}</span>}
        </div>
      </div>
    </div>
  );
}
const SUB = "Every lamp we make can be opened, mended and handed on.";
const HISTORY: (Omit<Version, "content"> & { look: Look })[] = [
  { id: "9", label: "Today, 14:02", note: "Inez turned the light on", look: { bg: "#123c33", ink: "#fff6e3", title: "Light for a long time", size: 10.6, weight: 650, sub: SUB, button: "See the lamps", art: 3, nav: true } },
  { id: "8", label: "Today, 11:47", note: "Inez drew the lamp again", look: { bg: "#123c33", ink: "#fff6e3", title: "Light for a long time", size: 10.6, weight: 650, sub: SUB, button: "See the lamps", art: 2, nav: true } },
  { id: "7", label: "Today, 09:30", note: "Marek tried it in green", look: { bg: "#123c33", ink: "#fff6e3", title: "Lamps that last", size: 12.5, weight: 650, sub: SUB, button: "See the lamps", art: 2, nav: true } },
  { id: "6", label: "Yesterday, 17:15", note: "Marek tried it in yellow", look: { bg: "#ffd23f", ink: "#17171a", title: "Lamps that last", size: 12.5, weight: 650, sub: SUB, button: "See the lamps", art: 2, nav: true } },
  { id: "5", label: "Yesterday, 13:08", note: "Inez added a lamp", look: { bg: "#ffffff", ink: "#17171a", title: "Lamps that last", size: 12.5, weight: 650, sub: SUB, button: "See the lamps", art: 1, nav: true } },
  { id: "4", label: "Yesterday, 10:22", note: "Marek moved it to the left", look: { bg: "#ffffff", ink: "#17171a", title: "Lamps that last", size: 12.5, weight: 650, sub: SUB, button: "See the lamps", nav: true } },
  { id: "3", label: "Monday, 16:40", note: "Inez changed the letters", look: { bg: "#ffffff", ink: "#17171a", title: "Lamps that last", size: 10, weight: 600, sub: SUB, button: "Shop", center: true, nav: true } },
  { id: "2", label: "Monday, 15:12", note: "Marek wrote a line", look: { bg: "#ffffff", ink: "#17171a", title: "Welcome to Nordlys", size: 8, weight: 400, sub: "We sell lamps.", center: true, serif: true } },
  { id: "1", label: "Monday, 15:00", note: "The first version", look: { bg: "#ffffff", ink: "#17171a", title: "Untitled", size: 6, weight: 400, serif: true } },
];
const PAGES: Version[] = HISTORY.map(({ look, ...v }) => ({ ...v, content: <Site {...look} /> }));
const sheet = (lines: string[]) => <div style={{ containerType: "inline-size", height: "100%", background: "#fffdf6", color: "#17171a" }}><div style={{ padding: "9cqw", fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "4.4cqw", lineHeight: 1.5 }}>{lines.map((l) => <p key={l} style={{ margin: "0 0 1em" }}>{l}</p>)}</div></div>;
const LETTER: Version[] = [
  { id: "l4", label: "Friday, 21:40", note: "Sent", content: sheet(["Dear Noor,", "The boat is ours for the whole of June.", "Bring the blue tent and nothing that needs ironing. I will bring the coffee pot, and an apology for last year.", "Yours, Marek"]) },
  { id: "l3", label: "Friday, 21:12", note: "The apology is in", content: sheet(["Dear Noor,", "The boat is ours for the whole of June.", "Bring the blue tent. I will bring the coffee pot, and an apology.", "Marek"]) },
  { id: "l2", label: "Thursday, 18:05", note: "A bit too stiff", content: sheet(["Dear Noor,", "I am writing to let you know that the boat will be available to us for the month of June.", "Kind regards, Marek"]) },
  { id: "l1", label: "Thursday, 17:58", note: "The first line", content: sheet(["Noor,", "about the boat."]) },
];
function Past({ first, look, ...rest }: { first: Version[]; look?: boolean } & Partial<VersionsProps>) {
  const [all, setAll] = useState(first);
  return <Versions {...rest} versions={all} onRestore={look ? undefined : (v) => setAll((a) => [{ ...v, id: `back-${a.length}`, label: "Now", note: `Brought back from ${v.label}` }, ...a.map((x) => (x.label === "Now" ? { ...x, label: "A moment ago" } : x))])} />;
}

const VARIANTS = ["default", "dark", "text", "look"] as const;
export function VersionsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", background: { default: "#2340e8", dark: "#121214", text: "#0a4a36", look: "#ffd23f" }[v], fontFamily: SANS }}>
      {v === "default" ? <Past first={PAGES} label="History of the page" /> : null}
      {v === "dark" ? <Past first={PAGES} label="History of the page" paper="#121214" /> : null}
      {v === "text" ? <Past first={LETTER} label="History of the letter" paper="#0a4a36" width={460} ratio={0.95} radius={4} /> : null}
      {v === "look" ? <Past first={PAGES} look label="History of the page" ink="#17171a" paper="#ffd23f" /> : null}
    </main>
  );
}
