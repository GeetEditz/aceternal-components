"use client";

import { useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Takeover, type TakeoverItem } from "@/registry/takeover/takeover";

const VARIANTS = ["default", "light", "inline", "controlled"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const ITEMS: TakeoverItem[] = [
  { label: "Work", href: "#work", note: "Forty projects" },
  { label: "Studio", href: "#studio", note: "Six people" },
  { label: "Journal", href: "#journal", note: "Notes, monthly" },
  { label: "Contact", href: "#contact", note: "hello@printroom.example" },
];

function Page({ bg, ink, children }: { bg: string; ink: string; children?: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: bg, color: ink, fontFamily: SANS, display: "grid", gridTemplateRows: "auto 1fr" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px clamp(20px, 4vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", fontSize: 20 }}>
        <span>Print Room</span>
        {children}
      </header>
      <div style={{ display: "grid", placeContent: "center", padding: "0 clamp(20px, 4vw, 56px) 80px" }}>
        <h1 style={{ margin: 0, fontSize: "clamp(3.4rem, 14vw, 13rem)", lineHeight: 0.85, fontWeight: 900, letterSpacing: "-0.06em", textTransform: "uppercase" }}>
          Posters,
          <br />
          books, small press
        </h1>
      </div>
    </div>
  );
}

export function TakeoverDemo() {
  const v = useVariant(VARIANTS);
  const [open, setOpen] = useState(false);
  if (!v) return null;
  return (
    <main>
      {v === "default" ? (
        <Page bg="#efe9dc" ink="#161411">
          <Takeover items={ITEMS} fontFamily={SANS} />
        </Page>
      ) : null}
      {v === "light" ? (
        <Page bg="#161411" ink="#f4f1ea">
          <Takeover items={ITEMS} background="#f4f1ea" color="#161411" accent="#2743d6" label="Index" closeLabel="Shut" fontFamily={SANS} />
        </Page>
      ) : null}
      {v === "inline" ? (
        <Page bg="#efe9dc" ink="#161411">
          <Takeover placement="inline" background="#ff5b37" color="#161411" accent="#fff8ee" items={ITEMS.map(({ label, href }) => ({ label, href }))} fontFamily={SANS} />
        </Page>
      ) : null}
      {v === "controlled" ? (
        <Page bg="#efe9dc" ink="#161411">
          <span style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 14, fontWeight: 600 }}>
            <button onClick={() => setOpen(true)} style={{ font: "inherit", padding: "10px 16px", borderRadius: 999, border: "1.5px solid currentColor", background: "transparent", cursor: "pointer" }}>
              Open from here
            </button>
            <Takeover items={ITEMS} open={open} onOpenChange={setOpen} placement="fixed" accent="#ffd23f" fontFamily={SANS} />
          </span>
        </Page>
      ) : null}
    </main>
  );
}
