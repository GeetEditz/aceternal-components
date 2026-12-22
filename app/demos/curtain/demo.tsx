"use client";

import { useRef, useState } from "react";

import { useVariant } from "@/lib/use-variant";
import { Curtain, type CurtainHandle, type CurtainProps } from "@/registry/curtain/curtain";

const VARIANTS = ["default", "rows", "label", "fine"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

const PAGES = {
  home: { bg: "#efe9dc", ink: "#161411", title: "Home", line: "Posters, books and the odd small press." },
  work: { bg: "#161411", ink: "#f4f1ea", title: "Work", line: "Forty projects, all of them printed." },
  about: { bg: "#ff5b37", ink: "#161411", title: "About", line: "Six people, one old tram depot." },
} as const;
type Key = keyof typeof PAGES;

/* A tiny site: the links call play(), and the page swaps while the screen is covered. */
function Site({ curtain: props, label }: { curtain: CurtainProps; label?: boolean }) {
  const curtain = useRef<CurtainHandle>(null);
  const [page, setPage] = useState<Key>("home");
  const [next, setNext] = useState<Key>("home");
  const cur = PAGES[page];
  const go = (k: Key) => {
    if (k === page) return;
    setNext(k);
    void curtain.current?.play(() => setPage(k));
  };
  return (
    <main style={{ position: "relative", minHeight: "100vh", background: cur.bg, color: cur.ink, fontFamily: SANS, display: "grid", gridTemplateRows: "auto 1fr" }}>
      <Curtain ref={curtain} fontFamily={SANS} label={label ? PAGES[next].title : undefined} {...props} />
      <nav style={{ display: "flex", gap: 28, padding: "28px clamp(20px, 4vw, 56px)", fontSize: 14, fontWeight: 600 }}>
        {(Object.keys(PAGES) as Key[]).map((k) => (
          <button key={k} onClick={() => go(k)} aria-current={k === page ? "page" : undefined} style={{ all: "unset", cursor: "pointer", opacity: k === page ? 1 : 0.5, textDecoration: k === page ? "underline" : "none", textUnderlineOffset: 6 }}>
            {PAGES[k].title}
          </button>
        ))}
      </nav>
      <div style={{ display: "grid", placeContent: "center", padding: "0 clamp(20px, 4vw, 56px) 80px" }}>
        <h1 style={{ margin: 0, fontSize: "clamp(4rem, 17vw, 15rem)", lineHeight: 0.85, fontWeight: 900, letterSpacing: "-0.06em", textTransform: "uppercase" }}>{cur.title}</h1>
        <p style={{ margin: "24px 0 0", fontSize: 20, opacity: 0.7 }}>{cur.line}</p>
      </div>
    </main>
  );
}

export function CurtainDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <>
      {v === "default" ? <Site curtain={{ bars: 7, from: "center", colors: ["#161411", "#232019"] }} /> : null}
      {v === "rows" ? <Site curtain={{ bars: 5, direction: "right", colors: ["#2743d6", "#1f36b0"], stagger: 90 }} /> : null}
      {v === "label" ? <Site label curtain={{ bars: 4, colors: ["#161411", "#161411"], labelColor: "#ffd23f", stagger: 60 }} /> : null}
      {v === "fine" ? <Site curtain={{ bars: 16, from: "end", duration: 450, stagger: 28, colors: ["#ff5b37", "#ff7a45"] }} /> : null}
    </>
  );
}
