"use client";

import { useVariant } from "@/lib/use-variant";
import { Keyboard, type KeyboardProps, type Shortcut } from "@/registry/keyboard/keyboard";

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

/* ---------- Keyboard: the shortcuts of a drawing app ---------- */
const [B, R, Y, V] = ["#1f3bff", "#ff5a2e", "#ffc21a", "#0e7a55"];
const KEYS: Shortcut[] = [
  { id: "find", keys: ["Mod", "KeyK"], label: "Find", color: B }, { id: "save", keys: ["Mod", "KeyS"], label: "Save", color: B }, { id: "undo", keys: ["Mod", "KeyZ"], label: "Undo", color: R }, { id: "copy", keys: ["Mod", "KeyC"], label: "Copy", color: V },
  { id: "paste", keys: ["Mod", "KeyV"], label: "Paste", color: V }, { id: "group", keys: ["Mod", "KeyG"], label: "Group", color: Y }, { id: "twin", keys: ["Mod", "KeyD"], label: "Double", color: V }, { id: "bold", keys: ["Mod", "KeyB"], label: "Bold", color: Y },
  { id: "send", keys: ["Mod", "Enter"], label: "Send it", color: B }, { id: "redo", keys: ["Mod", "Shift", "KeyZ"], label: "Redo", color: R }, { id: "ungroup", keys: ["Mod", "Shift", "KeyG"], label: "Ungroup", color: Y }, { id: "export", keys: ["Mod", "Shift", "KeyE"], label: "Export", color: B },
  { id: "left", keys: ["Alt", "KeyA"], label: "To the left", color: Y }, { id: "right", keys: ["Alt", "KeyD"], label: "To the right", color: Y }, { id: "middle", keys: ["Alt", "KeyH"], label: "To the middle", color: Y },
];
const PLAIN = KEYS.map(({ id, keys, label }) => ({ id, keys, label }));

const VARIANTS = ["default", "dark", "one", "yellow"] as const;
export function KeyboardDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const look: Partial<KeyboardProps> = v === "dark" ? { system: "mac", ink: "#f4f4f5", paper: "#2b2b30", deck: "#161618" } : v === "one" ? { list: false, accent: "#ff5a2e", shortcuts: PLAIN } : v === "yellow" ? { system: "windows", accent: "#111111", deck: "#e0ad00", shortcuts: PLAIN } : {};
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "center", gridTemplateColumns: "100%", justifyItems: "center", padding: "24px 14px", background: v === "dark" ? "#0c0c0e" : v === "yellow" ? "#ffd23f" : "#ffffff", fontFamily: SANS }}>
      <div style={{ width: "min(980px, 100%)" }}>
        <p style={{ margin: "0 0 18px", fontSize: 17, color: v === "dark" ? "#f4f4f5" : "#0c0c0e" }}>Hold Ctrl, Alt or Command, or press one here.</p>
        <Keyboard shortcuts={KEYS} {...look} />
      </div>
    </main>
  );
}
