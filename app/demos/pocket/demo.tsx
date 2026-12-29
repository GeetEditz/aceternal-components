"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Pocket, Secret, type PocketProps } from "@/registry/pocket/pocket";

const u = (n: number) => `calc(var(--u)*${n})`;
const at = (x: number, y: number, size: number, more?: CSSProperties): CSSProperties => ({ position: "absolute", left: u(x), top: u(y), fontSize: u(size), lineHeight: 1.1, letterSpacing: "-.02em", whiteSpace: "nowrap", ...more });

/** A night train: hills, a moon, and a lit-up train that goes through. */
function Train({ shown }: { shown: boolean }) {
  return (
    <span style={{ position: "absolute", inset: 0, background: "#fff1d6", color: "#1b1c3a" }}>
      <svg viewBox="0 0 352 108" style={{ position: "absolute", left: 0, top: 0, width: "100%" }} aria-hidden>
        <path d="M0 0H352V108H0Z" fill="#1d2a6b" /><circle cx="292" cy="30" r="15" fill="#ffd45c" /><circle cx="285" cy="26" r="13" fill="#1d2a6b" />
        <path d="M196 22h.01M228 46h.01M178 50h.01M330 58h.01M250 18h.01M322 14h.01" stroke="#fff1d6" strokeWidth="3" strokeLinecap="round" />
        <path d="M0 88Q50 44 104 74T214 62T352 70V108H0Z" fill="#2f45a3" /><path d="M0 98Q80 70 160 92T352 86V108H0Z" fill="#131c4d" />
        <g><path d="M96 78H268Q296 78 302 98H96Z" fill="#ff5b3a" /><path d="M0 78H92V98H0Z" fill="#ff5b3a" /><path d="M8 83H22V91H8ZM30 83H44V91H30ZM52 83H66V91H52ZM74 83H86V91H74ZM104 83H118V91H104ZM126 83H140V91H126ZM148 83H162V91H148ZM170 83H184V91H170ZM192 83H206V91H192ZM214 83H228V91H214ZM236 83H250V91H236ZM262 83H276Q283 84 286 91H262Z" fill="#ffe08a" /></g>
        <path d="M0 101H352" stroke="#fff1d6" strokeWidth="2" strokeDasharray="7 5" />
      </svg>
      <b style={at(18, 14, 27, { color: "#fff1d6", fontWeight: 800, letterSpacing: "-.045em" })}>Hamburg to Vienna</b>
      {[["Leaves", "20:22", 18], ["Coach", "12", 118], ["Bed", "35", 190]].map(([a, b, x]) => <span key={a} style={at(x as number, 122, 14.5)}><span style={{ display: "block", opacity: 0.7 }}>{a}</span><b style={{ fontSize: "1.55em", fontWeight: 800 }}>{b}</b></span>)}
      <span style={at(18, 181, 19, { fontWeight: 700, letterSpacing: ".04em" })}><Secret shown={shown} keep={2}>K7R 4PM 92</Secret></span>
      <svg viewBox="0 0 9 9" style={{ position: "absolute", right: u(18), top: u(126), width: u(76) }} aria-hidden shapeRendering="crispEdges"><path fill="currentColor" d="M0 0h3v3h-3zM6 0h3v3h-3zM0 6h3v3h-3zM4 0h1v2h-1zM4 3h2v1h-2zM3 4h1v2h-1zM0 4h2v1h-2zM7 4h2v1h-2zM5 5h2v1h-2zM4 7h1v2h-1zM6 7h1v1h-1zM8 6h1v2h-1zM7 8h1v1h-1z" /><path fill="#fff1d6" d="M1 1h1v1h-1zM7 1h1v1h-1zM1 7h1v1h-1z" /></svg>
    </span>
  );
}

/** A museum membership: a few plain shapes, like a poster. */
function Museum({ shown }: { shown: boolean }) {
  return (
    <span style={{ position: "absolute", inset: 0, background: "#f4c9d6", color: "#1a1a1a" }}>
      <svg viewBox="0 0 352 222" style={{ position: "absolute", inset: 0, width: "100%" }} aria-hidden>
        <path d="M182 0H352V222H182Z" fill="#e23b2e" /><path d="M182 222A85 85 0 0 1 352 222Z" fill="#1f49c7" /><circle cx="267" cy="78" r="46" fill="#ffc72e" /><path d="M267 32A46 46 0 0 1 267 124Z" fill="#fff6e6" /><path d="M182 0H224V42A42 42 0 0 1 182 0Z" fill="#1a1a1a" />
      </svg>
      <b style={at(18, 16, 30, { fontWeight: 800, letterSpacing: "-.05em", lineHeight: 0.98 })}>Museum<br />of Modern<br />Shapes</b>
      <span style={at(18, 146, 15.5)}>Member for 2027<br /><b>Ines Aldana</b></span>
      <span style={at(18, 190, 17, { fontWeight: 700 })}><Secret shown={shown} keep={3}>4410 7 286</Secret></span>
    </span>
  );
}

const BARS = [26, 58, 84, 60, 34, 42, 30, 66, 48, 40, 76, 90, 94, 62, 30, 44, 34, 38, 32, 54, 84, 92, 40];
/** A concert ticket. */
function Gig({ shown }: { shown: boolean }) {
  return (
    <span style={{ position: "absolute", inset: 0, background: "#d9f24b", color: "#14210f" }}>
      <svg viewBox="0 0 352 222" style={{ position: "absolute", inset: 0, width: "100%" }} aria-hidden>
        {BARS.map((h, i) => <rect key={i} x={14 + i * 14.2} y={135 - h / 2} width="8" height={h} rx="4" fill={i % 5 === 2 ? "#ff4f8b" : "#14210f"} />)}
      </svg>
      <b style={at(18, 12, 46, { fontWeight: 900, letterSpacing: "-.065em" })}>Low Tide</b>
      <span style={at(20, 62, 15.5)}>Friday 12 March, doors at 7</span>
      <span style={at(18, 192, 18, { fontWeight: 700 })}><Secret shown={shown} keep={2}>LT 5530 81</Secret></span>
      <b style={{ ...at(0, 191, 18), left: "auto", right: u(18) }}>Row C, 14</b>
    </span>
  );
}

/** Opens, shows and closes by itself until somebody points at it. */
function Kept(p: Partial<PocketProps> & { card: "train" | "museum" | "gig" }) {
  const { card, ...rest } = p;
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const done = useRef(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const steps = [() => setOpen(true), () => setShown(true), () => {}, () => setShown(false), () => setOpen(false), () => {}];
    const t = setInterval(() => { if (!done.current) steps[i++ % steps.length]!(); }, 1200);
    const stop = (e: Event) => { if (e.isTrusted) { done.current = true; clearInterval(t); } };
    const on = ["pointermove", "pointerdown", "keydown"];
    on.forEach((n) => addEventListener(n, stop, true));
    return () => { clearInterval(t); on.forEach((n) => removeEventListener(n, stop, true)); };
  }, []);
  const [title, code, keep] = card === "train" ? ["Night train to Vienna", "K7R 4PM 92", 2] as const : card === "museum" ? ["Museum card", "4410 7 286", 3] as const : ["Low Tide, Friday", "LT 5530 81", 2] as const;
  return (
    <Pocket title={title} note={(s) => <Secret shown={s} keep={keep}>{code}</Secret>} {...rest} open={open} onOpenChange={setOpen} shown={shown} onShownChange={setShown} style={{ maxWidth: 460, margin: "0 auto" }}>
      {(s) => (card === "train" ? <Train shown={s} /> : card === "museum" ? <Museum shown={s} /> : <Gig shown={s} />)}
    </Pocket>
  );
}

const VARIANTS = ["default", "dark", "leather", "warm"] as const;
const PAGE = {"default":"#ffffff","dark":"#121214","leather":"#ffffff","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { weave: "cord", cloth: "#1f7a55", thread: "#f7d06a" }, leather: {}, warm: { cloth: "#c39a5e", thread: "#7d2f1c" } };

export function PocketDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={560}><Kept key={v} card={v === "dark" ? "gig" : v === "leather" ? "museum" : "train"} {...(v === "leather" ? { weave: "leather" as const, cloth: "#a9592b", thread: "#ffe3b8" } : (LOOK[v] as Partial<PocketProps>))} /></Stage>;
}
