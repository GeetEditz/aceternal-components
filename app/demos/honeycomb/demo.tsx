"use client";

import { type ReactNode } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Honeycomb, type HoneycombItem } from "@/registry/honeycomb/honeycomb";

const I = (d: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>;
const APPS: HoneycombItem[] = ([
  ["Clock", "#111113", <><circle cx="12" cy="12" r="9" /><path d="M12 6.500V12l3.500 2.500" /></>], ["Weather", "#1766e0", <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400" /></>],
  ["Messages", "#0b8f4d", <path key="p" d="M4 5h16v11H11l-5 4v-4H4z" />], ["Music", "#e5273a", <><path d="M9 18V6l10-2v12" /><circle cx="6.500" cy="18" r="2.500" /><circle cx="16.500" cy="16" r="2.500" /></>],
  ["Maps", "#0a7f86", <><path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z" /><circle cx="12" cy="9" r="2.300" /></>], ["Heart", "#d31c5b", <path key="p" d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z" />],
  ["Photos", "#c2570c", <><rect x="3.500" y="5" width="17" height="14" rx="2.500" /><path d="M4 16l5-5 4 4 3-3 4.500 4.500" /></>], ["Mail", "#2f5bea", <><rect x="3" y="5.500" width="18" height="13" rx="2.500" /><path d="M4 7.500l8 6 8-6" /></>],
  ["Timer", "#9a5b00", <><path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9" /></>], ["Calls", "#0b8f4d", <path key="p" d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4c0 1-1 1.500-2 1.500C11 20 4 13 3.500 6c0-1 .5-2 1.500-2z" />],
  ["Notes", "#8a6a00", <><path d="M5 3.500h14v17H5z" /><path d="M9 8.500h6M9 12.500h6M9 16.500h3" /></>], ["Camera", "#44444d", <><path d="M4 7.500h4l1.500-2.500h5L16 7.500h4v11H4z" /><circle cx="12" cy="13" r="3.200" /></>],
  ["Wallet", "#111113", <><rect x="3" y="6" width="18" height="13" rx="2.500" /><path d="M3 10h18M15 15h3" /></>], ["Home", "#c2570c", <path key="p" d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />], ["Sleep", "#4b3fc4", <path key="p" d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z" />],
  ["Train", "#1766e0", <><rect x="6" y="3.500" width="12" height="13" rx="3" /><path d="M6 11h12M8.500 20.500l1.500-4M15.500 20.500l-1.500-4" /></>], ["Trees", "#0b7a50", <path key="p" d="M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4" />], ["Bag", "#d31c5b", <><path d="M5 8h14l1 12.500H4z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></>],
  ["Bolt", "#8a6a00", <path key="p" d="M13 3L5 13.500h6L10 21l8-10.500h-6z" />], ["Water", "#0a7f86", <path key="p" d="M12 3s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z" />], ["Star", "#7a2bd0", <path key="p" d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900L6.700 20l1.100-6L3.400 9.800l6-.8z" />],
  ["Flag", "#e5273a", <path key="p" d="M6 21V4h12l-3 4.500L18 13H6" />], ["Key", "#44444d", <><circle cx="8" cy="15.500" r="4" /><path d="M11 12.500L19.500 4M16 7.500l3 3" /></>], ["Cup", "#c2570c", <path key="p" d="M5 7h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 9h1.500a2.500 2.500 0 0 1 0 5H17" />],
  ["Book", "#2f5bea", <path key="p" d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13" />], ["Sound", "#0b7a50", <path key="p" d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.500v3" />], ["Gift", "#7a2bd0", <path key="p" d="M4 9h16v4H4zM5.500 13v7.500h13V13M12 9v11.500M12 9C9 9 7 4 9.500 4S12 9 12 9s0-5 2.500-5S15 9 12 9" />],
  ["Search", "#111113", <><circle cx="10.500" cy="10.500" r="6" /><path d="M15 15l5.500 5.500" /></>], ["Friends", "#1766e0", <><circle cx="8.500" cy="8" r="3.500" /><path d="M2.500 20c0-8 12-8 12 0M15.500 5a3.500 3.500 0 0 1 0 6.500M18 14c2.500 1 3.500 3 3.500 6" /></>], ["Lock", "#8a6a00", <><rect x="5" y="10.500" width="14" height="10" rx="2.500" /><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" /></>],
] as [string, string, ReactNode][]).map(([label, color, d]) => ({ id: label, label, color, icon: I(d) }));
// Black icons would disappear on a dark page.
const NIGHT = APPS.map((a) => (a.color === "#111113" ? { ...a, color: "#4a4a55" } : a));
const page = (a: HoneycombItem) => (
  <div style={{ height: "100%", display: "grid", placeItems: "center", alignContent: "center", gap: 14 }}>
    <div style={{ width: 120 }}>{a.icon}</div>
    <b style={{ fontSize: 46, letterSpacing: "-.05em", lineHeight: 1 }}>{a.label}</b>
  </div>
);

const VARIANTS = ["default", "dark", "small", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","small":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { ink: "#f4f4f5", paper: "#121214" }, small: {}, warm: { ink: "#1d1a14", paper: "#f4ecdc" } };

export function HoneycombDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={620}><Honeycomb key={v} items={v === "dark" ? NIGHT : APPS} render={page} size={v === "small" ? 60 : 84} height={470} {...LOOK[v]} /></Stage>;
}
