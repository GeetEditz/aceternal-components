"use client";

import { useRef, useState, type CSSProperties } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Capture, type CaptureHandle } from "@/registry/capture/capture";

const RED = { default: "#ff3d2e", dark: "#ff5a3d", plain: "#1f5bff", warm: "#b8371b" };
function Bug({ kind }: { kind: (typeof VARIANTS)[number] }) {
  const ref = useRef<CaptureHandle>(null);
  const [on, setOn] = useState(false);
  const pill: CSSProperties = { height: 48, padding: "0 22px", borderRadius: 24, fontSize: 16, fontWeight: 650, cursor: "pointer" };
  return (
    <div style={{ width: "100%", display: "grid", justifyItems: "center", gap: 20 }}>
      <Capture ref={ref} onActiveChange={setOn} accent={RED[kind]} style={{ width: "100%", borderRadius: 28, height: 460, background: "#f3efe8" }}
        footer={kind === "plain" ? undefined : (_, close) => <form onSubmit={(e) => { e.preventDefault(); close(); }} style={{ display: "flex", gap: 8, padding: 6, borderRadius: 30, background: "#fff", width: "min(440px,calc(100% - 32px))" }}><input autoFocus aria-label="What is wrong?" placeholder="What is wrong?" style={{ flex: 1, minWidth: 0, border: 0, outline: 0, padding: "0 16px", fontSize: 16, color: "#111", background: "none" }} /><button style={{ ...pill, border: 0, background: RED[kind], color: "#fff" }}>Send</button></form>}>
        <div style={{ height: 460, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20, padding: 28, color: "#1a1613", boxSizing: "border-box", alignContent: "start" }}>
          {[["Kettle", "€ 64", "#2453ff", "M62 78h76l14 92H48zM100 78V62M138 92c34-4 34 52 8 54M62 96 40 82"], ["Lamp", "€ -12", "#ffb800", "M100 60 60 120h80zM100 120v50M74 170h52"], ["Stool", "€ 89", "#0d9a5f", "M56 84h88M66 84 54 172M134 84l12 88M62 134h76"]].map(([n, p, c, d]) => (
            <div key={n}><div style={{ height: 330, borderRadius: 22, background: c, display: "grid", placeItems: "center" }}><svg aria-hidden viewBox="0 0 200 220" width="210" fill={n === "Stool" ? "none" : "#fff"} stroke="#fff" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 740, letterSpacing: "-.04em", marginTop: 14 }}><span>{n}</span><span>{p}</span></div></div>
          ))}
        </div>
      </Capture>
      <button type="button" onClick={() => ref.current?.start()} style={{ ...pill, border: 0, background: on ? "#555" : kind === "dark" ? "#fff" : "#111", color: kind === "dark" && !on ? "#111" : "#fff" }}>{on ? "Draw a box" : kind === "plain" ? "Take a picture" : "Report a problem"}</button>
    </div>
  );
}

const VARIANTS = ["default", "dark", "plain", "warm"] as const;
const PAGE = { default: "#ffd9d2", dark: "#121214", plain: "#dbe6ff", warm: "#f1dfc2" };

export function CaptureDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={1080}><Bug key={v} kind={v} /></Stage>;
}
