"use client";

/*
  ReceiptPrinter: a receipt that feeds out of a printer, line by line. The printer stays put and the paper
  comes out of its slot below it: a print head sweeps each line left to right and the paper feeds down a
  step. When it's done, pull the paper down (or press Tear): it rips at the slot, leaves a sliver behind,
  and the torn receipt opens full screen. Self-contained: React only.
*/

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type ReceiptLine = { label: string; value?: string };

export type ReceiptPrinterProps = {
  title: string;
  subtitle?: string;
  items: ReceiptLine[];
  total?: ReceiptLine;
  footer?: string;
  /** Text to draw as a barcode at the end. */
  barcode?: string;
  /** "view" prints when it scrolls into view; "mount" straight away; "manual" waits for play. */
  start?: "view" | "mount" | "manual";
  /** Change this number to print again. */
  play?: number;
  speed?: number;
  width?: number;
  /** Let people tear the finished receipt off. */
  tearable?: boolean;
  /** After a tear, show the torn receipt full screen. */
  expandOnTear?: boolean;
  onDone?: () => void;
  onTear?: () => void;
  paper?: string;
  ink?: string;
  body?: string;
  fontFamily?: string;
};

type Row = {
  kind: "title" | "sub" | "rule" | "item" | "total" | "foot" | "code";
  a?: string;
  b?: string;
  text: string;
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const TEETH = 34;
const TOOTH = 5;

function bars(text: string) {
  // A deterministic stripe pattern from the text: the look of a barcode, not a scannable one.
  const out: number[] = [];
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    out.push(
      1 + (c % 3),
      1 + ((c >> 2) % 2),
      1 + ((c >> 3) % 3),
      1 + ((c >> 1) % 2),
    );
  }
  return out;
}

/* The paper's outline as clip-path points. The free end (bottom) is always serrated; the top, at the slot,
   becomes a ragged torn edge once torn off. */
function outline(torn: boolean) {
  const pts: string[] = [];
  for (let i = 0; i <= TEETH; i++)
    pts.push(
      `${((i / TEETH) * 100).toFixed(2)}% ${torn && i % 2 === 0 ? TOOTH - ((i * 7) % 3) : 0}px`,
    );
  for (let i = TEETH; i >= 0; i--)
    pts.push(
      `${((i / TEETH) * 100).toFixed(2)}% calc(100% - ${i % 2 ? 0 : TOOTH}px)`,
    );
  return `polygon(${pts.join(", ")})`;
}

/* Is a hex colour light? Decides the printer's label colour. */
function isLight(hex: string) {
  const m = hex.replace("#", "");
  const full = m.length === 3 ? m.replace(/./g, "$&$&") : m;
  if (!/^[0-9a-f]{6}$/i.test(full)) return false;
  const [r, g, b] = [0, 2, 4].map(
    (i) => parseInt(full.slice(i, i + 2), 16) / 255,
  );
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.6;
}

/* A soft, realistic shadow for a clipped shape: a blurred wrapper around a clipped fill (blurring the clipped
   element itself would cut the blur off at the shape's edge), plus a tight contact shadow. */
function Shadow({ clip, strength = 1 }: { clip: string; strength?: number }) {
  const layer = (blur: number, x: number, y: number, o: number) => (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        filter: `blur(${blur}px)`,
        transform: `translate(${x}px, ${y}px)`,
        opacity: o * strength,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: clip,
          background: "#000",
        }}
      />
    </div>
  );
  return (
    <>
      {layer(12 * strength, 3, 14 * strength, 0.16)}
      {layer(2.5, 1, 2, 0.14)}
    </>
  );
}

const sweepOf = (r: Row, speed: number) =>
  (r.kind === "rule"
    ? 160
    : r.kind === "code"
      ? 520
      : 120 + r.text.length * 16) / speed;

export function ReceiptPrinter({
  title,
  subtitle,
  items,
  total,
  footer,
  barcode,
  start = "view",
  play = 0,
  speed = 1,
  width = 300,
  tearable = true,
  expandOnTear = true,
  onDone,
  onTear,
  paper = "#fbfaf6",
  ink = "#1c1c1c",
  body = "#1a1a1a",
  fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace",
}: ReceiptPrinterProps) {
  const rows: Row[] = [
    { kind: "title", text: title },
    ...(subtitle ? [{ kind: "sub" as const, text: subtitle }] : []),
    { kind: "rule", text: "" },
    ...items.map((i) => ({
      kind: "item" as const,
      a: i.label,
      b: i.value,
      text: `${i.label} ${i.value ?? ""}`,
    })),
    ...(total
      ? [
          { kind: "rule" as const, text: "" },
          {
            kind: "total" as const,
            a: total.label,
            b: total.value,
            text: `${total.label} ${total.value ?? ""}`,
          },
        ]
      : []),
    ...(footer
      ? [
          { kind: "rule" as const, text: "" },
          { kind: "foot" as const, text: footer },
        ]
      : []),
    ...(barcode ? [{ kind: "code" as const, text: barcode }] : []),
  ];

  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null); // takes the drag and the tear
  const paperEl = useRef<HTMLDivElement>(null); // takes the line feed
  const head = useRef<HTMLSpanElement | null>(null);
  const reveal = useRef<HTMLDivElement | null>(null);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState(0);
  const [torn, setTorn] = useState(false);
  const [zoom, setZoom] = useState(false);
  const zoomPaper = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; dx: number; dy: number } | null>(
    null,
  );
  const timer = useRef(0);
  const done = !busy && count === rows.length && count > 0;

  const begin = useCallback(() => {
    setTorn(false);
    sheet.current?.getAnimations().forEach((a) => a.cancel());
    if (sheet.current) sheet.current.style.transform = "";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(rows.length);
      return;
    }
    setCount(0);
    setBusy(true);
    setRun((r) => r + 1);
  }, [rows.length]);

  useEffect(() => {
    if (start === "mount") begin();
    if (start !== "view" || !root.current) return;
    const io = new IntersectionObserver(
      ([e]) => e?.isIntersecting && (begin(), io.disconnect()),
      { threshold: 0.4 },
    );
    io.observe(root.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);
  useEffect(() => {
    if (play) begin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  // Print the next line, or finish.
  useEffect(() => {
    if (!busy || !run) return;
    if (count >= rows.length) {
      setBusy(false);
      onDone?.();
      return;
    }
    timer.current = window.setTimeout(
      () => setCount((c) => c + 1),
      sweepOf(rows[count]!, speed) + 90 / speed,
    );
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, run, count, speed]);

  // The newest line: clip-reveal under the moving head, then a stepped feed.
  useLayoutEffect(() => {
    const el = reveal.current;
    const row = rows[count - 1];
    if (!el || !busy || !row) return;
    const sweep = sweepOf(row, speed);
    paperEl.current?.animate(
      [
        { transform: `translateY(-${el.offsetHeight}px)` },
        { transform: "none" },
      ],
      { duration: 140 / speed, easing: "steps(4, end)" },
    );
    el.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      { duration: sweep, easing: "linear", fill: "both" },
    );
    head.current?.animate(
      [
        { transform: "translateX(-14px)", opacity: 1 },
        { transform: `translateX(${el.offsetWidth}px)`, opacity: 1 },
        { opacity: 0 },
      ],
      { duration: sweep + 60, easing: "linear", fill: "both" },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const tear = useCallback(
    (dx = 0) => {
      if (torn || !done) return;
      setTorn(true);
      navigator.vibrate?.(10);
      onTear?.();
      const el = sheet.current;
      if (!el) return;
      const from = el.style.transform || "none";
      el.style.transform = "";
      const tilt = dx ? Math.max(-6, Math.min(6, dx * 0.06)) : -2.5;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.animate(
        [
          { transform: from },
          {
            transform: `translate(${dx * 0.2}px, 34px) rotate(${tilt}deg)`,
            offset: 0.45,
          },
          {
            transform: `translate(${dx * 0.15}px, 22px) rotate(${tilt * 0.8}deg)`,
          },
        ],
        { duration: reduced ? 0 : 700, easing: EASE, fill: "forwards" },
      );
      if (expandOnTear)
        window.setTimeout(() => setZoom(true), reduced ? 0 : 420);
    },
    [done, expandOnTear, onTear, torn],
  );

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tearable || !done || torn) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !sheet.current) return;
    d.dx = e.clientX - d.x;
    d.dy = e.clientY - d.y;
    const pull = Math.max(0, d.dy) + Math.abs(d.dx) * 0.5;
    // Paper is held by the printer: it gives a little, then rips.
    sheet.current.style.transform = `translate(${d.dx * 0.25}px, ${pull * 0.22}px) rotate(${-d.dx * 0.03}deg)`;
    if (pull > 90) {
      drag.current = null;
      tear(d.dx);
    }
  };
  const onUp = () => {
    if (!drag.current || !sheet.current) return;
    drag.current = null;
    const from = sheet.current.style.transform;
    sheet.current.style.transform = "";
    sheet.current.animate([{ transform: from }, { transform: "none" }], {
      duration: 420,
      easing: "cubic-bezier(.3,1.6,.5,1)",
    });
  };

  const line = (r: Row, i: number, isNew: boolean) => {
    const common: CSSProperties = { padding: "3px 0" };
    let content: ReactNode;
    if (r.kind === "title")
      content = (
        <div
          style={{
            ...common,
            textAlign: "center",
            fontWeight: 800,
            fontSize: 15,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            paddingTop: 6,
          }}
        >
          {r.text}
        </div>
      );
    else if (r.kind === "sub")
      content = (
        <div style={{ ...common, textAlign: "center", opacity: 0.65 }}>
          {r.text}
        </div>
      );
    else if (r.kind === "rule")
      content = (
        <div
          aria-hidden
          style={{
            ...common,
            overflow: "hidden",
            whiteSpace: "nowrap",
            opacity: 0.55,
          }}
        >
          {"- ".repeat(40)}
        </div>
      );
    else if (r.kind === "item" || r.kind === "total")
      content = (
        <div
          style={{
            ...common,
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            ...(r.kind === "total" ? { fontWeight: 800, fontSize: 15 } : {}),
          }}
        >
          <span>{r.a}</span>
          <span>{r.b}</span>
        </div>
      );
    else if (r.kind === "foot")
      content = (
        <div style={{ ...common, textAlign: "center", opacity: 0.7 }}>
          {r.text}
        </div>
      );
    else
      content = (
        <div
          aria-label={`Code ${r.text}`}
          style={{
            ...common,
            display: "grid",
            justifyItems: "center",
            gap: 4,
            paddingTop: 8,
          }}
        >
          <div aria-hidden style={{ display: "flex", height: 38 }}>
            {bars(r.text).map((w, k) => (
              <span
                key={k}
                style={{
                  width: w * 1.6,
                  background: k % 2 ? "transparent" : ink,
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 10, letterSpacing: "0.3em" }}>{r.text}</span>
        </div>
      );
    return (
      <div key={`${run}-${i}`} style={{ position: "relative" }}>
        <div ref={isNew ? (el) => void (reveal.current = el) : undefined}>
          {content}
        </div>
        {isNew && busy ? (
          <span
            ref={(el) => void (head.current = el)}
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              top: 1,
              bottom: 1,
              width: 14,
              opacity: 0,
              borderRadius: 2,
              background: `linear-gradient(90deg, transparent, ${ink}33)`,
              pointerEvents: "none",
            }}
          />
        ) : null}
      </div>
    );
  };

  // Full-screen view of the torn receipt: it flies from the printer to the centre, and back on close.
  const overlay = useRef<HTMLDivElement>(null);
  const fit = useRef({ dx: 0, dy: 0, scale: 1 });
  const close = useCallback(() => {
    const to = zoomPaper.current;
    const from = sheet.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!to || !from) return setZoom(false);
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const k = fit.current.scale;
    overlay.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reduced ? 0 : 380,
      fill: "forwards",
    });
    const anim = to.animate(
      [
        { transform: `scale(${k}) rotate(-1deg)` },
        {
          transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(1) rotate(-2deg)`,
        },
      ],
      { duration: reduced ? 0 : 480, easing: EASE, fill: "forwards" },
    );
    anim.onfinish = () => {
      from.style.visibility = "";
      setZoom(false);
    };
  }, []);

  useLayoutEffect(() => {
    if (!zoom) return;
    const to = zoomPaper.current;
    const from = sheet.current;
    if (!to || !from) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const scale = Math.max(
      1,
      Math.min(
        1.7,
        (innerHeight * 0.86) / b.height,
        (innerWidth * 0.9) / b.width,
      ),
    );
    fit.current = {
      dx: a.left + a.width / 2 - (b.left + b.width / 2),
      dy: a.top + a.height / 2 - (b.top + b.height / 2),
      scale,
    };
    from.style.visibility = "hidden";
    overlay.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: reduced ? 0 : 300,
      fill: "both",
    });
    to.animate(
      [
        {
          transform: `translate(${fit.current.dx}px, ${fit.current.dy}px) scale(1) rotate(-2.5deg)`,
        },
        { transform: `scale(${scale}) rotate(-1deg)` },
      ],
      { duration: reduced ? 0 : 650, easing: EASE, fill: "both" },
    );
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [zoom, close]);

  const shown = rows.slice(0, count);
  const canTear = tearable && done && !torn;
  const light = isLight(body);
  const fg = light ? "rgba(0,0,0,.62)" : "rgba(255,255,255,.72)";
  const status = busy ? "PRINTING" : canTear ? "DONE" : "READY";
  return (
    <div ref={root} style={{ width, display: "grid", fontFamily, color: ink }}>
      {/* The printer stays put; the paper feeds out of its slot below. */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          height: 50,
          borderRadius: 12,
          background: body,
          boxShadow: light
            ? "inset 0 1px 0 rgba(255,255,255,.8), 0 14px 26px -16px rgba(0,0,0,.45)"
            : "inset 0 1px 0 rgba(255,255,255,.08), 0 14px 26px -14px rgba(0,0,0,.6)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px 12px",
          color: fg,
          font: "600 9.5px/1 ui-monospace, SFMono-Regular, Menlo, monospace",
          letterSpacing: "0.18em",
        }}
      >
        <span aria-live="polite" style={{ whiteSpace: "nowrap" }}>
          {status}
        </span>
        <span style={{ flex: 1 }} />
        {tearable ? (
          <button
            type="button"
            onClick={() => tear()}
            disabled={!canTear}
            tabIndex={canTear ? 0 : -1}
            style={{
              height: 20,
              padding: "0 9px",
              borderRadius: 6,
              border: `1px solid ${light ? "rgba(0,0,0,.22)" : "rgba(255,255,255,.24)"}`,
              background: light
                ? "rgba(255,255,255,.6)"
                : "rgba(255,255,255,.06)",
              color: fg,
              font: "inherit",
              letterSpacing: "inherit",
              whiteSpace: "nowrap",
              cursor: canTear ? "pointer" : "default",
              opacity: canTear ? 1 : 0,
              transition: "opacity .3s",
            }}
          >
            TEAR ↓
          </button>
        ) : null}
        <span
          aria-hidden
          style={{
            width: 7,
            height: 7,
            flex: "none",
            borderRadius: 9,
            background: busy
              ? "#4ade80"
              : canTear
                ? "#f5a524"
                : light
                  ? "#bdb9b0"
                  : "#3f3f3f",
            boxShadow: busy
              ? "0 0 8px #4ade80"
              : canTear
                ? "0 0 6px #f5a524"
                : "none",
            animation: busy ? "receipt-blink .6s steps(2) infinite" : "none",
          }}
        />
        {/* The slot. */}
        <div
          style={{
            position: "absolute",
            left: 10,
            right: 10,
            bottom: 6,
            height: 5,
            borderRadius: 3,
            background: "#0b0b0b",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,.9)",
          }}
        />
        <style>{"@keyframes receipt-blink { 50% { opacity: .3 } }"}</style>
      </div>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "0 14px 60px",
          margin: "-8px -14px -60px",
        }}
      >
        {/* What's left in the slot after a tear. */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 30,
            right: 30,
            top: 0,
            height: 13,
            background: paper,
            clipPath: outline(false),
            opacity: torn ? 1 : 0,
            transition: "opacity .2s",
          }}
        />
        <div
          ref={sheet}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          style={{
            position: "relative",
            padding: "0 14px",
            cursor: canTear ? "grab" : "default",
            touchAction: canTear ? "none" : "auto",
            transformOrigin: "50% 0",
          }}
        >
          <div ref={paperEl} style={{ position: "relative" }}>
            {shown.length ? <Shadow clip={outline(torn)} /> : null}
            <div
              role="document"
              aria-busy={busy}
              aria-label={`Receipt: ${title}`}
              style={{
                position: "relative",
                background: `linear-gradient(180deg, rgba(0,0,0,.06), transparent 20px), ${paper}`,
                padding: shown.length ? `${torn ? 18 : 16}px 16px 14px` : 0,
                fontSize: 12.5,
                lineHeight: 1.5,
                clipPath: outline(torn),
                transition: `padding .2s ${EASE}`,
              }}
            >
              {shown.map((r, i) => line(r, i, i === count - 1))}
            </div>
          </div>
        </div>
      </div>
      {zoom
        ? createPortal(
            <div
              ref={overlay}
              role="dialog"
              aria-modal="true"
              aria-label={`Receipt: ${title}`}
              onClick={close}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 1000,
                display: "grid",
                placeItems: "center",
                background: "rgba(12,12,12,.6)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
            >
              <div
                ref={zoomPaper}
                onClick={(e) => e.stopPropagation()}
                style={{ position: "relative", width: width - 28 }}
              >
                <Shadow clip={outline(true)} strength={1.8} />
                <div
                  style={{
                    background: paper,
                    color: ink,
                    fontFamily,
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    padding: "18px 16px 14px",
                    position: "relative",
                    clipPath: outline(true),
                  }}
                >
                  {rows.map((r, i) => line(r, i, false))}
                </div>
              </div>
              <button
                ref={closeBtn}
                type="button"
                onClick={close}
                style={{
                  position: "fixed",
                  top: 18,
                  right: 18,
                  height: 34,
                  padding: "0 14px",
                  borderRadius: 99,
                  border: "1px solid rgba(255,255,255,.25)",
                  background: "rgba(0,0,0,.35)",
                  color: "#fff",
                  font: "600 11px/1 ui-monospace, monospace",
                  letterSpacing: "0.16em",
                  cursor: "pointer",
                }}
              >
                CLOSE ✕
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
