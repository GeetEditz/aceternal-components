"use client";

import { useEffect, useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Rewrite } from "@/registry/rewrite/rewrite";

const VARIANTS = ["default", "auto", "plans", "draft"] as const;

const SETS = {
  default: {
    "For designers": "Components that hold up in a design review, with motion you can tune down to the millisecond and ship without asking an engineer twice.",
    "For developers": "Components that hold up in a code review, with one file you can read in a sitting and ship without adding a single dependency.",
    "For founders": "Components that hold up in front of customers, with a finished look you can ship this week without hiring a second engineer.",
  },
  plans: {
    Solo: "One seat for one person, with every component, updates for a year and replies from us within three days.",
    Team: "Ten seats for one team, with every component, updates for a year and replies from us within one day.",
    Studio: "Unlimited seats for one company, with every component, updates for life and replies from us the same day.",
  },
  draft: {
    "First draft": "We are very excited to announce that our brand new library is now finally available for everyone to use.",
    "Second draft": "We are excited to announce that our new library is now available to everyone.",
    Final: "Our new library is now available to everyone.",
  },
} as const;

const LINES = ["We design websites that load fast.", "We design websites that read well.", "We design websites that people finish.", "We build websites that people finish."];

function Tabs({ options, value, onChange, dark }: { options: string[]; value: string; onChange: (v: string) => void; dark?: boolean }) {
  return (
    <div role="group" aria-label="Version" style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          onClick={() => onChange(o)}
          style={{
            border: 0,
            borderRadius: 999,
            padding: "9px 16px",
            fontFamily: "inherit",
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
            background: o === value ? (dark ? "#fff" : "#181613") : "transparent",
            color: o === value ? (dark ? "#000" : "#fff") : dark ? "rgba(255,255,255,.6)" : "rgba(24,22,19,.6)",
          }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Switcher({ kind }: { kind: keyof typeof SETS }) {
  const set = SETS[kind] as Record<string, string>;
  const keys = Object.keys(set);
  const [key, setKey] = useState(keys[0]!);
  return (
    <>
      <Tabs options={keys} value={key} onChange={setKey} />
      <Rewrite
        text={set[key]!}
        highlight={kind === "draft" ? "" : "#e8590c"}
        style={{ marginTop: 36, maxWidth: "24ch", minHeight: "5.6em", fontSize: "clamp(1.6rem, 4.6vw, 3.2rem)", lineHeight: 1.14, fontWeight: 600, letterSpacing: "-0.035em" }}
      />
    </>
  );
}

function Auto() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % LINES.length), 2600);
    return () => clearInterval(t);
  }, []);
  return <Rewrite as="h1" text={LINES[i]!} highlight="#ffb224" style={{ margin: 0, maxWidth: "14ch", fontSize: "clamp(2.4rem, 8vw, 5.6rem)", lineHeight: 1.02, fontWeight: 900, letterSpacing: "-0.05em" }} />;
}

export function RewriteDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "auto";
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "48px 7vw",
        background: dark ? "#000" : "#f4f1ea",
        color: dark ? "#fff" : "#181613",
        fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
      }}
    >
      {v === "auto" ? <Auto /> : <Switcher key={v} kind={v} />}
    </main>
  );
}
