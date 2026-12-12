"use client";

import { useState } from "react";

import { Poster } from "@/lib/demo-art";
import { useVariant } from "@/lib/use-variant";
import { Concertina } from "@/registry/concertina/concertina";

const VARIANTS = ["default", "leaflet", "fine", "manual"] as const;

export function ConcertinaDemo() {
  const v = useVariant(VARIANTS);
  const [open, setOpen] = useState(0.45);
  if (!v) return null;
  const hint = { margin: 0, textAlign: "center" as const, opacity: 0.5, fontSize: 13 };
  return (
    <main style={{ background: "#000", color: "#fff", padding: "0 8vw", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "manual" ? (
        <div style={{ minHeight: "100vh", display: "grid", alignContent: "center", gap: 28 }}>
          <Concertina open={open}>
            <Poster bg="#e9e3d6" ink="#181613" accent="#e8481c" word="Unfold" note="The autumn programme, all of it on one sheet" shape="sun" />
          </Concertina>
          <label style={{ justifySelf: "center", display: "flex", gap: 12, alignItems: "center", fontSize: 13 }}>
            Open
            <input type="range" min={0} max={1} step={0.01} value={open} onChange={(e) => setOpen(Number(e.target.value))} style={{ width: 240, accentColor: "#e8481c" }} />
          </label>
        </div>
      ) : (
        <>
          <p style={{ ...hint, height: "48vh", paddingTop: "20vh", boxSizing: "border-box" }}>Scroll to open</p>
          {v === "default" ? (
            <Concertina>
              <Poster bg="#e9e3d6" ink="#181613" accent="#e8481c" word="Unfold" note="The autumn programme, all of it on one sheet" shape="sun" />
            </Concertina>
          ) : null}
          {v === "leaflet" ? (
            <Concertina panels={3} ratio={16 / 10} fold={75}>
              <Poster bg="#14241c" ink="#e9f2df" accent="#9bd17a" word="Market" note="Every Saturday under the viaduct" shape="bars" />
            </Concertina>
          ) : null}
          {v === "fine" ? (
            <Concertina panels={14} ratio={21 / 9} fold={86}>
              <Poster bg="#2743d6" ink="#ffffff" accent="#ffd23f" word="Archive" note="Forty years of the print room" shape="arch" />
            </Concertina>
          ) : null}
          <p style={{ ...hint, padding: "24vh 0 40vh" }}>And the page carries on from here.</p>
        </>
      )}
    </main>
  );
}
