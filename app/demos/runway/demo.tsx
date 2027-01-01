"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Mark } from "@/lib/agent-marks";
import { Runway, type RunwayAgent } from "@/registry/runway/runway";

const tile = (bg: string, mark: ReactNode, pad = 3.5) => <svg viewBox="0 0 24 24"><rect width="24" height="24" fill={bg} /><svg x={pad} y={pad} width={24 - pad * 2} height={24 - pad * 2}>{mark}</svg></svg>;
const START: RunwayAgent[] = [
  { id: "claude", name: "Claude Code", plan: "Max", icon: tile("#efece6", <Mark of="claude" fill="#d97757" />), limits: [{ id: "5h", label: "5-hour session", left: 25, resets: 135, pace: 0.463 }, { id: "week", label: "Weekly limit", left: 58.4, resets: 5165, pace: 0.008 }], extra: { on: false, spent: 0, cap: 20 } },
  { id: "codex", name: "Codex", plan: "Plus", icon: tile("transparent", <Mark of="codex" />, 1), limits: [{ id: "5h", label: "5-hour limit", left: 88, resets: 210 }, { id: "week", label: "Weekly limit", left: 72, resets: 6000 }] },
  { id: "cursor", name: "Cursor", plan: "Pro", icon: tile("#111", <Mark of="cursor" fill="#fff" />), limits: [{ id: "month", label: "Monthly credits", left: 46, resets: 17200 }] },
];
/** What the one in use takes each minute. */
const PACE: Record<string, number> = { "claude 5h": 0.463, "claude week": 0.008, "codex 5h": 0.22, "codex week": 0.009, "cursor month": 0.002 };

/** Five minutes go by every two seconds. In your app the numbers come from your server. */
function Live({ dark, open }: { dark?: boolean; open?: string[] }) {
  const [agents, setAgents] = useState(START);
  const [use, setUse] = useState("claude");
  useEffect(() => {
    const t = setInterval(() => {
      if (document.hidden) return;
      setAgents((all) => all.map((a) => {
        const mine = a.id === use, spent = a.limits.some((l) => l.left <= 0);
        return {
          ...a,
          limits: a.limits.map((l) => {
            const pace = mine ? PACE[`${a.id} ${l.id}`] ?? 0 : 0;
            if (l.resets <= 5) return { ...l, left: 100, resets: l.id === "week" ? 10080 : 300, pace };
            return { ...l, resets: l.resets - 5, left: spent ? l.left : Math.max(0, l.left - pace * 5), pace };
          }),
          extra: a.extra?.on && mine && spent ? { ...a.extra, spent: Math.min(a.extra.cap, a.extra.spent + 0.35) } : a.extra,
        };
      }));
    }, 2000);
    return () => clearInterval(t);
  }, [use]);
  return (
    <Runway
      agents={agents}
      current={use}
      dark={dark}
      defaultOpen={open}
      onSwitch={setUse}
      onExtra={async (id, on) => {
        if (on) await new Promise((r) => setTimeout(r, 900));
        setAgents((all) => all.map((a) => (a.id === id && a.extra ? { ...a, extra: { ...a.extra, on } } : a)));
      }}
    />
  );
}

const CALM: RunwayAgent[] = [
  { ...START[1]!, limits: [{ id: "5h", label: "5-hour limit", left: 81, resets: 95, pace: 0.1 }, { id: "week", label: "Weekly limit", left: 76, resets: 6000 }] },
  { ...START[0]!, limits: [{ id: "5h", label: "5-hour session", left: 64, resets: 180 }, { id: "week", label: "Weekly limit", left: 55, resets: 5165 }] },
];

const VARIANTS = ["default", "open", "dark", "calm"] as const;

export function RunwayDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#0e0e10" : "#fbfbfb"} dark={v === "dark"} width={430}>
      {v === "default" ? <Live /> : null}
      {v === "open" ? <Live open={["claude"]} /> : null}
      {v === "dark" ? <Live dark open={["claude"]} /> : null}
      {v === "calm" ? <Runway agents={CALM} title="Limits" updated="Updated 2 minutes ago" /> : null}
    </Stage>
  );
}
