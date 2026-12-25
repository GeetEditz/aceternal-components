"use client";

/*
  PreviewRow: a row of pictures. Rest on one and it grows over its neighbours, comes to life and shows what is
  behind it. On a touch screen you tap. Self-contained: React only.
  The idea comes from the rows of titles on Netflix. This is an independent version of it.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type PreviewItem = {
  id: string;
  title: string;
  /** Fills the card. As a function it learns whether the card is open, to start a film or a movement. */
  picture: ReactNode | ((open: boolean) => ReactNode);
  /** What unfolds under the picture. */
  details: ReactNode;
  /** Where a press on the open picture goes. */
  href?: string;
};

export type PreviewRowProps = {
  items: PreviewItem[];
  /** Milliseconds of rest before the first one opens. The next ones follow at once. */
  delay?: number;
  /** How much an open card grows. */
  grow?: number;
  cardWidth?: number;
  /** Width divided by height. */
  ratio?: number;
  gap?: number;
  radius?: number;
  /** Room to the sides of the row: any CSS length. */
  side?: string;
  label?: string;
  ink?: string;
  /** Behind the details. */
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const E = "cubic-bezier(.2,.95,.25,1)";
const CSS = `
.pvr{position:relative;color:var(--pvr-i)}
.pvr-row{display:flex;gap:var(--pvr-g);overflow-x:auto;overflow-y:hidden;margin:0;padding:4px var(--pvr-s);list-style:none;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding:0 var(--pvr-s);overscroll-behavior-x:contain}
.pvr-row::-webkit-scrollbar{display:none}
.pvr-row li{flex:none;width:var(--pvr-w);scroll-snap-align:start}
.pvr-card{all:unset;box-sizing:border-box;display:block;position:relative;width:100%;aspect-ratio:var(--pvr-q);border-radius:var(--pvr-r);overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pvr-card:focus-visible{outline:3px solid var(--pvr-i);outline-offset:-3px;box-shadow:inset 0 0 0 6px var(--pvr-p)}
.pvr-card>*,.pvr-pic>*{display:block;width:100%;height:100%}
.pvr-pop{position:absolute;left:0;top:0;z-index:2;transform-origin:0 0;visibility:hidden;pointer-events:none;transition:transform .26s ${E},visibility 0s .26s}
.pvr-pop[data-open]{z-index:3;visibility:visible;pointer-events:auto;transition:transform .46s ${E}}
.pvr-shade{position:absolute;inset:0;border-radius:var(--pvr-r);box-shadow:0 18px 50px rgb(0 0 0/.34),0 3px 10px rgb(0 0 0/.18);opacity:0;transition:opacity .16s}
.pvr-pop[data-open] .pvr-shade{opacity:1;transition:opacity .3s .1s}
.pvr-body{position:relative;overflow:hidden;background:var(--pvr-p);border-radius:var(--pvr-r);clip-path:inset(0 0 var(--pvr-cut) 0 round calc(var(--pvr-r)*var(--pvr-k)));transition:clip-path .26s ${E}}
.pvr-pop[data-open] .pvr-body{clip-path:inset(0 0 0 0 round var(--pvr-r));transition:clip-path .46s ${E}}
.pvr-pic{all:unset;display:block;width:100%;aspect-ratio:var(--pvr-q);overflow:hidden}
a.pvr-pic{cursor:pointer}
a.pvr-pic:focus-visible{outline:3px solid var(--pvr-i);outline-offset:-6px}
.pvr-more{opacity:0;transform:translateY(-10px);transition:opacity .12s,transform .26s ${E}}
.pvr-pop[data-open] .pvr-more{opacity:1;transform:none;transition:opacity .26s .12s,transform .5s .06s ${E}}
.pvr-go{all:unset;box-sizing:border-box;position:absolute;z-index:1;top:4px;bottom:4px;width:52px;display:grid;place-items:center;cursor:pointer;opacity:0;visibility:hidden;transition:opacity .2s,visibility 0s .2s;-webkit-tap-highlight-color:transparent}
.pvr-go span{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--pvr-p);color:var(--pvr-i);box-shadow:0 2px 14px rgb(0 0 0/.3);transition:scale .3s cubic-bezier(.3,1.3,.5,1)}
.pvr-go:hover span{scale:1.1}.pvr-go:active span{scale:.94}
.pvr-go:focus-visible span{outline:3px solid var(--pvr-i);outline-offset:3px}
@media(hover:hover){.pvr:hover .pvr-go[data-can],.pvr-go[data-can]:focus-visible{opacity:1;visibility:visible;transition:opacity .2s}}
@media(prefers-reduced-motion:reduce){.pvr *{transition-duration:.01s!important;transition-delay:0s!important}}
`;

type Spot = { x: number; y: number; w: number; k: number; dx: number; dy: number };

export function PreviewRow({ items, delay = 320, grow = 1.42, cardWidth = 288, ratio = 16 / 9, gap = 10, radius = 10, side = "24px", label = "Titles", ink = "#ffffff", paper = "#1b1b1f", className, style }: PreviewRowProps) {
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [spots, setSpots] = useState<Record<string, Spot>>({});
  const [ends, setEnds] = useState([false, false]);
  const timer = useRef(0);
  const shut = useRef(0);
  const byKey = useRef(false);
  const from = useRef(0);

  /** Works out where the card is and where it will stand, then opens it on the next frame. */
  const show = useCallback(
    (id: string) => {
      clearTimeout(timer.current);
      from.current = row.current!.scrollLeft;
      const card = row.current!.querySelector<HTMLElement>(`[data-id="${quote(id)}"]`)!;
      const box = root.current!.getBoundingClientRect();
      const r = card.getBoundingClientRect();
      const w = Math.min(r.width * grow, box.width - 24);
      const k = r.width / w;
      const at = { x: r.left - box.left, y: r.top - box.top };
      const x = Math.min(box.width - w - 12, Math.max(12, at.x + r.width / 2 - w / 2));
      const y = at.y - (w / ratio - r.height) / 2;
      setSpots((s) => ({ ...s, [id]: { x, y, w, k, dx: at.x - x, dy: at.y - y } }));
      requestAnimationFrame(() => requestAnimationFrame(() => setOpen(id)));
    },
    [grow, ratio],
  );
  const hide = useCallback((back = false) => {
    clearTimeout(timer.current);
    setOpen((o) => {
      if (o === null) return o;
      shut.current = performance.now();
      if (back) row.current?.querySelector<HTMLElement>(`[data-id="${quote(o)}"]`)?.focus({ preventScroll: true });
      return null;
    });
  }, []);

  const measure = useCallback(() => {
    const el = row.current!;
    setEnds([el.scrollLeft > 4, el.scrollLeft < el.scrollWidth - el.clientWidth - 4]);
  }, []);
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(() => {
      measure();
      hide();
    });
    ro.observe(row.current!);
    return () => {
      ro.disconnect();
      clearTimeout(timer.current);
    };
  }, [measure, hide]);
  useEffect(() => {
    if (!open) return;
    // A moment later, because something that is still hidden cannot take the focus.
    const enter = byKey.current ? window.setTimeout(() => root.current?.querySelector<HTMLElement>(".pvr-pop[data-open] :is(a,button)")?.focus({ preventScroll: true }), 40) : 0;
    byKey.current = false;
    const away = (e: Event) => !(e.target as Element).closest?.(".pvr-pop[data-open]") && hide();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && hide(true);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      clearTimeout(enter);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open, hide]);

  const page = (d: number) => {
    const el = row.current!;
    const one = (el.firstElementChild as HTMLElement).offsetWidth + gap;
    const many = Math.max(1, Math.floor((el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft) + gap) / one));
    el.scrollBy({ left: d * many * one, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      className={`pvr ${className ?? ""}`}
      style={{ "--pvr-i": ink, "--pvr-p": paper, "--pvr-g": `${gap}px`, "--pvr-r": `${radius}px`, "--pvr-s": side, "--pvr-w": `min(${cardWidth}px,64vw)`, "--pvr-q": ratio, ...style } as CSSProperties}
    >
      <style href="aceternal-previewrow" precedence="default">
        {CSS}
      </style>
      <ul
        ref={row}
        className="pvr-row"
        onScroll={() => {
          measure();
          if (Math.abs(row.current!.scrollLeft - from.current) > 3) hide();
        }}
      >
        {items.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              className="pvr-card"
              data-id={it.id}
              aria-label={it.title}
              aria-expanded={open === it.id}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(timer.current);
                const warm = performance.now() - shut.current < 350;
                timer.current = window.setTimeout(() => show(it.id), warm ? 60 : delay);
              }}
              onPointerLeave={() => clearTimeout(timer.current)}
              onClick={(e) => {
                byKey.current = e.detail === 0;
                show(it.id);
              }}
            >
              {typeof it.picture === "function" ? it.picture(false) : it.picture}
            </button>
          </li>
        ))}
      </ul>
      {([-1, 1] as const).map((d) => (
        <button key={d} type="button" className="pvr-go" data-can={ends[d < 0 ? 0 : 1] ? "" : undefined} tabIndex={ends[d < 0 ? 0 : 1] ? 0 : -1} aria-label={d < 0 ? "Back" : "Further"} style={d < 0 ? { left: 0 } : { right: 0 }} onClick={() => page(d)}>
          <span>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={d < 0 ? "M11 3.500 5.500 9l5.500 5.500" : "M7 3.500 12.500 9 7 14.500"} />
            </svg>
          </span>
        </button>
      ))}
      {items.map((it) => {
        const s = spots[it.id];
        if (!s) return null;
        const on = open === it.id;
        const picture = typeof it.picture === "function" ? it.picture(on) : it.picture;
        return (
          <div
            key={it.id}
            className="pvr-pop"
            data-open={on ? "" : undefined}
            role="group"
            aria-label={it.title}
            style={{ width: s.w, translate: `${s.x}px ${s.y}px`, transform: on ? "none" : `translate(${s.dx}px,${s.dy}px) scale(${s.k})`, "--pvr-k": 1 / s.k, "--pvr-cut": `calc(100% - ${s.w / ratio}px)` } as CSSProperties}
            onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
          >
            <span className="pvr-shade" />
            <div className="pvr-body">
              {it.href ? (
                <a className="pvr-pic" href={it.href} aria-label={`Open ${it.title}`}>
                  {picture}
                </a>
              ) : (
                <div className="pvr-pic">{picture}</div>
              )}
              <div className="pvr-more">{it.details}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const quote = (s: string) => s.replace(/["\\]/g, "\\$&");
