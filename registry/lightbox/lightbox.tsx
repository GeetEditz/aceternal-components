"use client";

/*
  Lightbox: photos that open from their own place in the page. Swipe to the next one, pull it down and it shrinks in
  your hand, let go and it returns to exactly where it belongs. Self-contained: React only.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type LightboxImage = { src: string; alt: string; width: number; height: number; caption?: string };

export type LightboxProps = {
  images: LightboxImage[];
  /** Height a row of the wall aims for, in pixels. */
  row?: number;
  gap?: number;
  radius?: number;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1,.3,1)";
const CSS = `
.lbx{display:flex;flex-wrap:wrap;container-type:inline-size}
.lbx button{border:0;padding:0;background:none;color:inherit;font:inherit;cursor:pointer}
.lbx-thumb{position:relative;min-width:0;max-width:100%}
.lbx-thumb img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .4s ${EASE}}
.lbx-thumb:hover img{transform:scale(.975)}
.lbx :focus-visible{outline:2px solid currentColor;outline-offset:3px}
.lbx dialog{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;overflow:hidden;touch-action:none;user-select:none}
.lbx dialog::backdrop{background:none}
.lbx-back{position:absolute;inset:0;transition:opacity .3s}
.lbx-track{position:absolute;inset:0;cursor:grab}
.lbx-track:active{cursor:grabbing}
.lbx-slide{position:absolute;transform-origin:50% 50%;will-change:transform}
.lbx-slide img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;border-radius:inherit}
.lbx-bar{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:0 20px;height:72px;transition:opacity .25s;font-size:16px;pointer-events:none}
.lbx-bar button{width:48px;height:48px;border-radius:24px;display:grid;place-items:center;pointer-events:auto;background:color-mix(in oklab,currentColor 8%,transparent)}
.lbx-bar button:disabled{opacity:.35;cursor:default}
@media(prefers-reduced-motion:reduce){.lbx *{transition:none!important}}
`;

export function Lightbox({ images, row = 260, gap = 10, radius = 14, ink = "#111113", paper = "#ffffff", className, style }: LightboxProps) {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const fresh = useRef(false);
  const busy = useRef(false);
  const leaving = useRef(false);
  const hand = useRef<{ x: number; y: number; dx: number; dy: number; axis: "" | "x" | "y"; at: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [view, setView] = useState({ w: 1000, h: 700 });
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const thumb = (i: number) => root.current?.querySelectorAll<HTMLElement>(".lbx-thumb")[i];
  const slide = () => track.current?.querySelector<HTMLElement>(`[data-slide="${at}"]`);
  const step = view.w + 40;

  const fit = (m: LightboxImage) => {
    const side = view.w < 700 ? 12 : 90;
    const k = Math.min((view.w - side * 2) / m.width, (view.h - 160) / m.height);
    const [w, h] = [m.width * k, m.height * k];
    return { left: (view.w - w) / 2, top: (view.h - h) / 2, width: w, height: h };
  };
  /* The transform that puts a slide exactly on its thumbnail. */
  const home = (i: number) => {
    const t = thumb(i)?.getBoundingClientRect();
    const f = fit(images[i]!);
    if (!t) return { transform: "scale(.9)", borderRadius: `${radius}px` };
    const k = t.width / f.width;
    return { transform: `translate(${t.left + t.width / 2 - f.left - f.width / 2}px, ${t.top + t.height / 2 - f.top - f.height / 2}px) scale(${k})`, borderRadius: `${radius / k}px` };
  };
  const show = (i: number) => {
    setView({ w: innerWidth, h: innerHeight });
    setAt(i);
    fresh.current = true;
    setOpen(true);
  };
  useLayoutEffect(() => {
    if (!open || !fresh.current) return;
    fresh.current = false;
    box.current?.showModal();
    if (calm()) return;
    slide()?.animate([home(at), { transform: "none", borderRadius: `${radius}px` }], { duration: 480, easing: EASE });
    back.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const size = () => setView({ w: innerWidth, h: innerHeight });
    const still = (e: Event) => e.preventDefault();
    const d = box.current;
    addEventListener("resize", size);
    d?.addEventListener("wheel", still, { passive: false });
    return () => {
      removeEventListener("resize", size);
      d?.removeEventListener("wheel", still);
    };
  }, [open]);

  // Focus goes back to the thumbnail, once it is visible again.
  useEffect(() => {
    if (open || !leaving.current) return;
    leaving.current = false;
    thumb(at)?.focus({ preventScroll: true });
  }, [open, at]);

  const close = () => {
    const el = slide();
    if (busy.current) return;
    const end = () => {
      busy.current = false;
      box.current?.close();
      setOpen(false);
      leaving.current = true;
    };
    if (!el || calm()) return end();
    busy.current = true;
    box.current?.setAttribute("data-away", "true");
    const now = el.style.transform || "none";
    back.current?.animate([{ opacity: back.current.style.opacity || 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    el.animate([{ transform: now, borderRadius: `${radius}px` }, home(at)], { duration: 400, easing: EASE, fill: "forwards" }).onfinish = end;
  };
  const go = (by: number) => {
    const next = Math.max(0, Math.min(images.length - 1, at + by));
    if (busy.current || next === at) return;
    setAt(next);
    // The page moves along underneath, so there is always a place to return to.
    thumb(next)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  const put = (dx: number, dy: number, ease: boolean) => {
    const [t, el, b] = [track.current, slide(), back.current];
    if (!t || !el || !b) return;
    const how = ease && !calm() ? `transform .45s ${EASE}` : "none";
    t.style.transition = how;
    el.style.transition = how;
    t.style.transform = `translateX(${-at * step + (dy ? 0 : dx)}px)`;
    el.style.transform = dy ? `translate(${dx}px, ${dy}px) scale(${Math.max(0.55, 1 - Math.abs(dy) / 900)})` : "";
    b.style.opacity = String(Math.max(0.15, 1 - Math.abs(dy) / 420));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new picture or a new size settles the strip
  useLayoutEffect(() => put(0, 0, !fresh.current && open), [at]);
  useLayoutEffect(() => {
    if (open) put(0, 0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, view]);

  const now = images[at];
  const button = (label: string, d: string, onClick: () => void, off = false) => (
    <button type="button" aria-label={label} onClick={onClick} disabled={off}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
    </button>
  );
  return (
    <div ref={root} className={`lbx ${className ?? ""}`} style={{ gap, color: ink, ...style }}>
      {images.map((m, i) => (
        <button key={m.src} type="button" className="lbx-thumb" aria-label={`Open: ${m.alt}`} onClick={() => show(i)} style={{ flex: `${m.width / m.height} 1 min(${(row * m.width) / m.height}px, ${(42 * m.width) / m.height}cqw)`, maxWidth: `min(100%, ${(row * 1.7 * m.width) / m.height}px)`, aspectRatio: `${m.width} / ${m.height}`, visibility: open && at === i ? "hidden" : undefined }}>
          <img src={m.src} alt="" draggable={false} style={{ borderRadius: radius }} />
        </button>
      ))}
      {open ? (
        <dialog
          ref={box}
          aria-label="Photos"
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          style={{ color: ink }}
        >
          <div ref={back} className="lbx-back" style={{ background: paper }} />
          <div
            ref={track}
            className="lbx-track"
            onPointerDown={(e) => {
              if (e.button || busy.current) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              hand.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, axis: "", at: performance.now() };
            }}
            onPointerMove={(e) => {
              const h = hand.current;
              if (!h) return;
              h.dx = e.clientX - h.x;
              h.dy = e.clientY - h.y;
              if (!h.axis && Math.hypot(h.dx, h.dy) > 6) h.axis = Math.abs(h.dx) > Math.abs(h.dy) ? "x" : "y";
              const edge = (at === 0 && h.dx > 0) || (at === images.length - 1 && h.dx < 0);
              if (h.axis === "x") put(h.dx * (edge ? 0.3 : 1), 0, false);
              if (h.axis === "y") put(h.dx, h.dy || 0.01, false);
            }}
            onPointerUp={(e) => {
              const h = hand.current;
              hand.current = null;
              if (!h) return;
              const speed = 1000 / Math.max(40, performance.now() - h.at);
              if (!h.axis) {
                // A click next to the picture closes it.
                const r = slide()?.getBoundingClientRect();
                if (r && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close();
              } else if (h.axis === "y" && (Math.abs(h.dy) > 110 || Math.abs(h.dy * speed) > 700)) close();
              else {
                const by = h.axis === "x" && (Math.abs(h.dx) > view.w * 0.25 || Math.abs(h.dx * speed) > 500) ? -Math.sign(h.dx) : 0;
                if (images[at + by] && by) go(by);
                else put(0, 0, true);
              }
            }}
            onPointerCancel={() => {
              hand.current = null;
              put(0, 0, true);
            }}
          >
            {images.map((m, i) => {
              if (Math.abs(i - at) > 2) return null;
              const f = fit(m);
              return (
                <div key={m.src} data-slide={i} className="lbx-slide" aria-hidden={i !== at} style={{ ...f, left: f.left + i * step, borderRadius: radius, zIndex: i === at ? 2 : 1 }}>
                  <img src={m.src} alt={m.alt} draggable={false} />
                </div>
              );
            })}
          </div>
          <div className="lbx-bar" style={{ top: 0 }}>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{at + 1} of {images.length}</span>
            {button("Close", "M5 5l10 10M15 5L5 15", close)}
          </div>
          <div className="lbx-bar" style={{ bottom: 0 }}>
            <span role="status">{now?.caption ?? now?.alt}</span>
            <span style={{ display: "flex", gap: 8 }}>
              {button("Previous", "M12 4l-6 6 6 6", () => go(-1), at === 0)}
              {button("Next", "M8 4l6 6-6 6", () => go(1), at === images.length - 1)}
            </span>
          </div>
        </dialog>
      ) : null}
      <style href="aceternal-lightbox" precedence="default">{CSS + `.lbx dialog[data-away=true] .lbx-bar{opacity:0}`}</style>
    </div>
  );
}
