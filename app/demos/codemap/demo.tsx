"use client";

import { useContext, useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { DemoTile } from "@/lib/demo-tile";
import { useVariant } from "@/lib/use-variant";
import { CodeMap } from "@/registry/codemap/codemap";

import { AGENTS, FILES, shift } from "./code";

const VARIANTS = ["default", "dark", "solo", "warm"] as const;
const PAGE = { default: "#ececef", dark: "#000000", solo: "#1f3df5", warm: "#f4ecdc" };
const CREW = [{ id: "ada", name: "Ada", color: "#111113" }, { id: "bo", name: "Bo", color: "#e0531f" }];

export function CodeMapDemo() {
  const v = useVariant(VARIANTS);
  const tile = useContext(DemoTile);
  const [next] = useState(() => shift(11));
  const [server] = useState(() => { const all = shift(5, "server/"); return () => all("ada"); });
  if (!v) return null;
  const map = v === "solo"
    ? <CodeMap key={v} name="stemwork/server" files={FILES.filter((f) => f.path.startsWith("server/"))} agents={AGENTS.slice(0, 1)} next={server} height={380} warm={8} />
    : <CodeMap key={v} name="stemwork/shop" files={FILES} agents={v === "warm" ? CREW : AGENTS} next={next} theme={v === "dark" ? "dark" : "light"} height={tile ? 270 : undefined} />;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={v === "solo" ? 620 : 880}>{map}</Stage>;
}
