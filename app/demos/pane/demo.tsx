"use client";

import { useState } from "react";

import { DemoMain } from "@/lib/demo-tile";
import { useVariant } from "@/lib/use-variant";
import { Pane, type PaneState } from "@/registry/pane/pane";

const VARIANTS = ["default", "dark", "note", "folded"] as const;
const PAGE = { default: "#eef0f2", dark: "#0c0c0e", note: "#cfe3d6", folded: "#eef0f2" };
const SONGS = [["Slow Weather", "Inland Sea", "4:12"], ["Night Buses", "Ottoline", "3:38"], ["Upstairs Piano", "Mira Holt", "5:04"], ["Paper Boats", "Inland Sea", "2:57"], ["Kitchen Light", "Ottoline", "3:21"], ["Long Division", "Mira Holt", "4:46"], ["Harbour, 6 am", "Inland Sea", "6:10"]] as const;

const Songs = ({ line }: { line: string }) => (
  <ul style={{ margin: 0, padding: "0 18px 18px", listStyle: "none", fontSize: 16, letterSpacing: "-.012em" }}>
    {SONGS.map(([title, by, time]) => (
      <li key={title} style={{ display: "flex", gap: 12, alignItems: "center", height: 48, padding: "0 10px", borderTop: `1px solid ${line}` }}>
        <b style={{ flex: 1, minWidth: 0, fontWeight: 560, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</b>
        <span style={{ opacity: 0.65 }}>{by}</span>
        <span style={{ width: 40, textAlign: "right", opacity: 0.65, fontVariantNumeric: "tabular-nums" }}>{time}</span>
      </li>
    ))}
  </ul>
);

export function PaneDemo() {
  const v = useVariant(VARIANTS);
  const [open, setOpen] = useState(true);
  const [state, setState] = useState<PaneState>();
  if (!v) return null;
  const dark = v === "dark", all = { open, onClose: () => setOpen(false), state: state ?? (v === "folded" ? "small" : "normal"), onStateChange: setState } as const;
  return (
    <DemoMain style={{ height: "var(--tile, 100vh)", boxSizing: "border-box", padding: "clamp(16px, 4vw, 40px)", background: PAGE[v], color: dark ? "#f4f4f5" : "#17171a", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <div style={{ position: "relative", height: "100%" }}>
        <button type="button" data-again onClick={() => { setState("normal"); setOpen(true); }} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", height: 46, padding: "0 20px", border: 0, borderRadius: 23, background: dark ? "#f4f4f5" : "#17171a", color: dark ? "#17171a" : "#fff", font: "inherit", fontSize: 16, fontWeight: 560, whiteSpace: "nowrap", cursor: "pointer", opacity: open ? 0 : 1, visibility: open ? "hidden" : "visible", transition: "opacity .25s .1s" }}>Open it again</button>
        {v === "default" || v === "folded" ? <Pane {...all} fold={v === "folded" ? "capsule" : "genie"} title="Sunday" width={500} height={340}><Songs line="#17171a14" /></Pane> : null}
        {v === "dark" ? <Pane {...all} title="Sunday" width={500} height={340} paper="#1c1c20" ink="#f4f4f5"><Songs line="#ffffff1a" /></Pane> : null}
        {v === "note" ? (
          <Pane {...all} title="For Jonas" width={380} height={300} size={36} paper="#fffdf4">
            <p style={{ margin: 0, padding: "4px 26px 26px", fontSize: 18, lineHeight: 1.5, letterSpacing: "-.014em" }}>The key is with Ada, two doors down. Water the figs on Thursday, not before. The cat will tell you that nobody has fed her. Somebody has.</p>
          </Pane>
        ) : null}
      </div>
    </DemoMain>
  );
}
