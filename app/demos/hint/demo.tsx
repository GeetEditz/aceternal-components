"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Hint } from "@/registry/hint/hint";

const VARIANTS = ["default", "dark", "below", "player"] as const;
const PAGE = { default: "#e9e9ee", dark: "#0c0c0e", below: "#ffffff", player: "#ff6a3d" };
const I = ({ children }: { children: ReactNode }) => <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>;
const TOOLS = [
  { id: "move", label: "Move", keys: "V", icon: <I><path d="M5.500 3.500 19 11l-6 1.800-2.800 5.700z" /></I> },
  { id: "frame", label: "Frame", keys: "F", icon: <I><path d="M7.500 3v18M16.500 3v18M3 7.500h18M3 16.500h18" /></I> },
  { id: "shape", label: "Rectangle", keys: "R", icon: <I><rect x="4" y="5" width="16" height="14" rx="2.500" /></I> },
  { id: "pen", label: "Pen", keys: "P", icon: <I><path d="m4 20 1.400-5.200L16.200 4a2 2 0 0 1 2.800 0l1 1a2 2 0 0 1 0 2.800L9.200 18.600zM13.800 6.400l3.800 3.800" /></I> },
  { id: "text", label: "Text", keys: "T", icon: <I><path d="M5 7V5h14v2M12 5v14M9.500 19h5" /></I> },
  { id: "note", label: "Leave a comment", keys: "C", gap: true, icon: <I><path d="M12 4c4.700 0 8.500 3.200 8.500 7.200s-3.800 7.300-8.500 7.300c-1 0-2-.15-2.900-.4L4.500 20l1.100-3.700C4.300 15 3.500 13.200 3.500 11.200 3.500 7.200 7.300 4 12 4z" /></I> },
  { id: "hand", label: "Hand", keys: "H", icon: <I><path d="M8 12.500V6a1.500 1.500 0 0 1 3 0v5M11 10.500V4.500a1.500 1.500 0 0 1 3 0v6M14 11V6a1.500 1.500 0 0 1 3 0v8.500A6.500 6.500 0 0 1 10.500 21c-2.400 0-3.800-1.100-5-3l-2.200-3.700a1.500 1.500 0 0 1 2.500-1.600L8 15.300" /></I> },
  { id: "play", label: "Play the prototype", keys: "⌘ ↵", icon: <I><path d="M7.500 4.800v14.400L19 12z" /></I> },
];

const WORDS = [
  { id: "bold", label: "Bold", keys: "⌘ B", icon: <I><path d="M7.500 5h5.500a3.400 3.400 0 0 1 0 6.800H7.500zM7.500 11.800h6.300a3.600 3.600 0 0 1 0 7.200H7.500z" /></I> },
  { id: "italic", label: "Italic", keys: "⌘ I", icon: <I><path d="M10.500 5h6M7.500 19h6M14 5l-4 14" /></I> },
  { id: "strike", label: "Strike through", keys: "⌘ ⇧ X", icon: <I><path d="M4.500 12h15M16.500 7.500C16 6 14.300 5 12 5 9.400 5 7.500 6.300 7.500 8.300M7.300 16c.5 1.800 2.200 3 4.700 3 2.700 0 4.700-1.300 4.700-3.500" /></I> },
  { id: "link", label: "Add a link", keys: "⌘ K", gap: true, icon: <I><path d="M10.500 7.500 12.700 5.300a4.250 4.250 0 0 1 6 6L16.500 13.500M13.500 16.500 11.300 18.700a4.250 4.250 0 0 1-6-6L7.500 10.500M9.500 14.500l5-5" /></I> },
  { id: "list", label: "Bullet list", icon: <I><path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20M4.800 6.500h.01M4.800 12h.01M4.800 17.500h.01" /></I> },
  { id: "quote", label: "Quote", icon: <I><path d="M5 5v14M10 8h10M10 12h10M10 16h6" /></I> },
];
const PLAYER = [
  { id: "back", label: "Back to the start", icon: <I><path d="M18.500 5.500v13L8.500 12zM5.500 5.500v13" /></I> },
  { id: "play", label: "Play", keys: "Space", icon: <I><path d="M7.500 4.800v14.400L19 12z" /></I> },
  { id: "next", label: "Next song", icon: <I><path d="M5.500 5.500v13l10-6.500zM18.500 5.500v13" /></I> },
  { id: "love", label: "Keep this one", keys: "L", gap: true, icon: <I><path d="M12 19.500S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300c0 5.700-8 10.200-8 10.200z" /></I> },
];

export function HintDemo() {
  const v = useVariant(VARIANTS);
  const [phone, setPhone] = useState(false);
  useEffect(() => { const q = matchMedia("(max-width: 480px)"), set = () => setPhone(q.matches); set(); q.addEventListener("change", set); return () => q.removeEventListener("change", set); }, []);
  if (!v) return null;
  const size = phone ? 34 : 48;
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={600}>
      <div style={{ display: "grid", justifyItems: "center" }}>
        {v === "default" ? <Hint items={TOOLS} defaultValue="pen" size={size} /> : null}
        {v === "dark" ? <Hint items={TOOLS} defaultValue="text" size={size} paper="#1e1e22" ink="#f4f4f5" tip="#f4f4f5" tipInk="#17171a" accent="#7c5cff" /> : null}
        {v === "below" ? <Hint items={WORDS} value={null} side="bottom" size={phone ? 40 : 42} label="Text" /> : null}
        {v === "player" ? <Hint items={PLAYER} value={null} size={phone ? 54 : 60} paper="#17171a" ink="#ffffff" tip="#ffffff" tipInk="#17171a" label="Player" /> : null}
      </div>
    </Stage>
  );
}
