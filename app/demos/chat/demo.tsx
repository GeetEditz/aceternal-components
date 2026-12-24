"use client";

import { useEffect, useRef, useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Chat, type ChatMessage, type ChatProps } from "@/registry/chat/chat";

const VARIANTS = ["default", "green", "fresh", "dark"] as const;
const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const REPLIES = ["Yes, we have three left in Marigold.", "It is 84 euros, and delivery is free this week. Shall I keep one for you?", "Done. It is waiting under your name until Saturday."];

const START: ChatMessage[] = [{ id: "a", from: "them", text: "Hello! How can I help?" }, { id: "b", from: "me", text: "I am looking for the table lamp" }, { id: "c", from: "them", text: "Good choice." }, { id: "d", from: "them", text: "Which colour do you have in mind?" }];
function Talk({ start = START, ...look }: { start?: ChatMessage[] } & Omit<Partial<ChatProps>, "messages">) {
  const [list, setList] = useState(start);
  const [typing, setTyping] = useState(false);
  const n = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (
    <Chat
      {...look}
      style={{ width: "min(460px, 100%)" }}
      messages={list}
      typing={typing}
      onSend={(text) => {
        const k = ++n.current;
        setList((l) => [...l, { id: `m${k}`, from: "me", text }]);
        timers.current.push(setTimeout(() => setTyping(true), 700), setTimeout(() => (setTyping(false), setList((l) => [...l, { id: `r${k}`, from: "them", text: REPLIES[(k - 1) % 3] }])), 2300));
      }}
    />
  );
}

export function ChatDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ minHeight: "100vh", boxSizing: "border-box", display: "grid", placeItems: "center", padding: "clamp(16px, 5vh, 56px) clamp(12px, 4vw, 40px)", background: v === "dark" ? "#09090b" : "#f4f4f5", color: "#111113", fontFamily: SANS }}>
      {v === "default" ? <Talk /> : null}
      {v === "green" ? <Talk color="#c9f24b" colorInk="#111113" /> : null}
      {v === "fresh" ? <Talk start={START.slice(0, 1)} placeholder="Ask anything" /> : null}
      {v === "dark" ? <Talk ink="#f4f4f5" paper="#18181b" bubble="#2a2a30" /> : null}
    </main>
  );
}
