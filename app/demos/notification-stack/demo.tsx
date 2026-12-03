"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { useVariant } from "@/lib/use-variant";
import { NotificationStack, type Notice } from "@/registry/notification-stack/notification-stack";

const VARIANTS = ["default", "dark", "quiet", "narrow"] as const;

const I = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const ICONS = {
  message: I(<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z" />),
  calendar: I(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>),
  shield: I(<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>),
  card: I(<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>),
  bell: I(<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>),
};

const SOURCE: Omit<Notice, "id" | "at">[] = [
  { app: "Messages", title: "Maya Chen", message: "Still on for the 3pm sync today?", icon: ICONS.message, color: "linear-gradient(135deg,#3b82f6,#38bdf8)" },
  { app: "Calendar", title: "Design review", message: "Starts in 15 minutes · Room 4B", icon: ICONS.calendar, color: "linear-gradient(135deg,#f97316,#fbbf24)" },
  { app: "Security", title: "New sign-in", message: "Chrome on Windows · Lisbon", icon: ICONS.shield, color: "linear-gradient(135deg,#ef4444,#fb923c)" },
  { app: "Wallet", title: "Payment received", message: "$1,240.00 from Northwind Studio", icon: ICONS.card, color: "linear-gradient(135deg,#14b8a6,#38bdf8)" },
  { app: "Reminders", title: "Renew domain", message: "Your domain expires in 3 days", icon: ICONS.bell, color: "linear-gradient(135deg,#8b5cf6,#60a5fa)" },
];

/* A feed that keeps receiving notifications, the way the stack would be used for real. */
function Feed({ theme, live = true, width }: { theme: "light" | "dark"; live?: boolean; width?: number }) {
  const next = useRef(live ? 3 : 4);
  const [items, setItems] = useState<Notice[]>(() => {
    const now = Date.now();
    const n = live ? 3 : 4;
    return Array.from({ length: n }, (_, i) => ({ ...SOURCE[n - 1 - i]!, id: i, at: now - [0, 90, 240, 600][i]! * 1000, unread: i < 2 }));
  });
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || !live) return;
    const t = setInterval(() => {
      const k = next.current++;
      setItems((list) => [{ ...SOURCE[k % SOURCE.length]!, id: k, at: Date.now(), unread: true }, ...list].slice(0, 4));
    }, 3500);
    return () => clearInterval(t);
  }, [paused, live]);
  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <NotificationStack
        theme={theme}
        width={width}
        items={items}
        onDismiss={(id) => setItems((l) => l.filter((n) => n.id !== id))}
        onClear={() => setItems([])}
        onExpand={() => setItems((l) => l.map((n) => ({ ...n, unread: false })))}
      />
    </div>
  );
}

export function NotificationStackDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#f6f5f1]" />;
  const dark = v === "dark";
  return (
    <main className={`flex min-h-dvh items-start justify-center px-6 pt-20 pb-32 ${dark ? "bg-[#0e0e10]" : "bg-[#f6f5f1]"}`}>
      <Feed theme={dark ? "dark" : "light"} live={v !== "quiet"} width={v === "narrow" ? 320 : undefined} />
    </main>
  );
}
