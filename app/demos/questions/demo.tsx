"use client";

import { useVariant } from "@/lib/use-variant";
import { Questions, type Question } from "@/registry/questions/questions";

const VARIANTS = ["default", "skip", "lime", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const ASK: Question[] = [
  { id: "what", name: "Project", ask: "What can we make for you?", options: [{ id: "site", label: "A website", note: "from 6 weeks" }, { id: "brand", label: "A brand", note: "from 8 weeks" }, { id: "else", label: "Something else" }] },
  { id: "tell", name: "Idea", ask: "Tell us in a few words", placeholder: "An app for our library", when: (a) => a.what === "else" },
  { id: "when", name: "Start", ask: "When would you like to begin?", options: [{ id: "now", label: "As soon as possible" }, { id: "month", label: "In a month or two" }, { id: "look", label: "Just looking around" }] },
  { id: "mail", name: "Email", ask: "Where can we reach you?", hint: "We answer within a day.", type: "email", autoComplete: "email", placeholder: "you@example.com", check: (v) => !/^\S+@\S+\.\S+$/.test(v) && "That is not a full address" },
];
const VISIT: Question[] = [
  { id: "name", name: "Name", ask: "What is your name?", autoComplete: "name", placeholder: "Amara Osei" },
  { id: "note", name: "Note", ask: "Anything we should know?", hint: "Allergies, a wheelchair, a dog.", optional: true },
  { id: "day", name: "Day", ask: "Which day suits you?", options: [{ id: "fri", label: "Friday", note: "from 16:00" }, { id: "sat", label: "Saturday", note: "from 10:00" }] },
];
const End = ({ children }: { children: string }) => <strong style={{ fontSize: 24, letterSpacing: "-0.03em" }}>{children}</strong>;
const WIDE = { width: "min(560px, 100%)", margin: "4vh auto 0" };
const done = () => {};

export function QuestionsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", alignContent: "start", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : v === "lime" ? "#1b3a2f" : "#ffffff", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Questions questions={ASK} onDone={done} style={WIDE}><End>Thank you. We will write today.</End></Questions> : null}
      {v === "skip" ? <Questions questions={VISIT} onDone={done} style={WIDE}><End>See you soon.</End></Questions> : null}
      {v === "lime" ? <Questions accent="#c9f24b" accentInk="#111113" ink="#f4f4f5" paper="#1b3a2f" wrong="#ffb4a3" questions={ASK} onDone={done} style={WIDE}><End>Thank you. We will write today.</End></Questions> : null}
      {v === "dark" ? <Questions ink="#f4f4f5" paper="#09090b" accent="#8ea0ff" accentInk="#111113" wrong="#ff9d8f" questions={ASK} onDone={done} style={WIDE}><End>Thank you. We will write today.</End></Questions> : null}
    </main>
  );
}
