"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Antigravity, ClaudeCode, Codex, Copilot, Cursor, Gemini, Windsurf } from "@/lib/agent-marks";
import { Ditto, type DittoItem } from "@/registry/ditto/ditto";

const URL = "https://mcp.acme.com/mcp";
const json = (key: string) => JSON.stringify({ mcpServers: { acme: { [key]: URL } } }, null, 2);
const RUN = { hint: "Copy, then run /mcp", copied: "Copied, now run /mcp" }, PASTE = { copied: "Copied, now paste it" };
const ITEMS: (DittoItem & { color: string })[] = [
  { id: "claude", name: "Claude Code", ...RUN, value: `claude mcp add --transport http acme ${URL}`, icon: <ClaudeCode />, color: "#d97757" },
  { id: "codex", name: "Codex", ...RUN, value: `codex mcp add acme --url ${URL}`, icon: <Codex />, color: "#6b82ff" },
  { id: "antigravity", name: "Antigravity", hint: "Copy to mcp_config", ...PASTE, value: json("serverUrl"), icon: <Antigravity />, color: "#22a867" },
  { id: "cursor", name: "Cursor", hint: "Copy to mcp.json", ...PASTE, value: json("url"), icon: <Cursor />, color: "#8b909c" },
  { id: "gemini", name: "Gemini CLI", ...RUN, value: `gemini mcp add --transport http acme ${URL}`, icon: <Gemini />, color: "#4f8ff7" },
  { id: "copilot", name: "Copilot", hint: "Copy to mcp.json", ...PASTE, value: json("url"), icon: <Copilot />, color: "#9b6cf0" },
  { id: "windsurf", name: "Windsurf", hint: "Copy to mcp_config", ...PASTE, value: json("serverUrl"), icon: <Windsurf />, color: "#14b8a6" },
];
const some = (...ids: string[]) => ids.map((id) => ITEMS.find((i) => i.id === id)!);
const blue = (list: DittoItem[]) => list.map((i) => ({ ...i, color: undefined }));
const FOUR = some("claude", "codex", "antigravity", "cursor");

/* On our home page this demo presses itself. That must never touch your clipboard, so only a real press copies. */
let real = true;
const copy = async (text: string) => {
  if (!real) return true;
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
};

const VARIANTS = ["default", "colors", "dark", "one"] as const;

export function DittoDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0c0d10" : "#fff"} dark={v === "dark"} width={v === "one" ? 288 : 1010}>
      <div onClickCapture={(e) => { real = e.isTrusted; }} style={{ marginInline: v === "one" ? 0 : -14 }}>
        {v === "default" ? <Ditto copy={copy} items={blue(FOUR)} /> : null}
        {v === "colors" ? <Ditto copy={copy} items={FOUR} /> : null}
        {v === "dark" ? <Ditto copy={copy} dark items={some("claude", "gemini", "copilot", "windsurf")} /> : null}
        {v === "one" ? <Ditto copy={copy} items={blue(some("claude"))} /> : null}
      </div>
    </Stage>
  );
}
