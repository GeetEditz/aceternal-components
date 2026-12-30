"use client";

import { useEffect, useState } from "react";

import { PHOTOS } from "@/lib/demo-prints";
import { DemoMain } from "@/lib/demo-tile";
import { useVariant } from "@/lib/use-variant";
import { Prints, type PrintsProps } from "@/registry/prints/prints";

const LOOK: Record<string, Partial<PrintsProps>> = {
  default: {},
  light: { background: "#f1f1ef", ink: "#141414", frame: "#ffffff", panel: "#141414", panelInk: "#ffffff" },
  once: { loop: false, defaultIndex: 0 },
  warm: { background: "#e2401f", frame: "#fff6e8", panel: "#fff6e8", panelInk: "#2a130c" },
};

const VARIANTS = ["default", "light", "once", "warm"] as const;

export function PrintsDemo() {
  const v = useVariant(VARIANTS);
  const [live, setLive] = useState(false);
  useEffect(() => setLive(self === top), []);
  if (!v) return null;
  return (
    // Inside a page the wheel belongs to that page, until the pointer is moved over the stack.
    <DemoMain style={{ height: "var(--tile, 100vh)", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}><div style={{ height: "100%" }} onPointerMove={(e) => { if (!live && Math.abs(e.movementX) + Math.abs(e.movementY) > 0) setLive(true); }} onPointerLeave={() => setLive(self === top)}>
      <Prints key={v} items={PHOTOS} defaultIndex={2} wheel={live} {...LOOK[v]} />
    </div></DemoMain>
  );
}
