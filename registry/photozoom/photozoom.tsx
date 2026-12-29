"use client";

/*
  PhotoZoom: a whole photo library in one grid. Pinch, press or use the keys, and the grid goes from a few big photos
  to years at a glance, with every photo travelling to its new place around the one you look at. React only.
  The idea comes from the library in Apple Photos. This is an independent version of it.
*/

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type Photo = { id: string; src: string; alt: string };
export type PhotoGroup = { /** "June 2027". */ label: string; photos: Photo[] };
export type ZoomLevel = { /** "Days". */ label: string; /** Photos next to each other on a wide screen. */ columns: number; /** The same on a phone. */ narrow?: number };

export type PhotoZoomProps = {
  groups: PhotoGroup[];
  /** From near to far. */
  levels?: ZoomLevel[];
  defaultLevel?: number;
  /** A press on a photo at the nearest level. */
  onOpen?: (photo: Photo) => void;
  height?: string;
  gap?: number;
  label?: string;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const LEVELS: ZoomLevel[] = [
  { label: "Days", columns: 4, narrow: 2 },
  { label: "Weeks", columns: 7, narrow: 4 },
  { label: "Months", columns: 12, narrow: 7 },
  { label: "Years", columns: 22, narrow: 12 },
];
const CSS = `
.phz{position:relative;color:var(--phz-i);background:var(--phz-p);overflow:hidden}
.phz-view{height:var(--phz-h);overflow-y:auto;overflow-x:hidden;scrollbar-width:none;touch-action:pan-y;position:relative;overflow-anchor:none;outline:none}
.phz-view::-webkit-scrollbar{display:none}
.phz-all{position:relative;overflow:hidden}
.phz-pic{all:unset;position:absolute;left:0;top:0;width:200px;height:200px;transform-origin:0 0;cursor:zoom-in;-webkit-tap-highlight-color:transparent}
.phz-pic img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;user-select:none;-webkit-user-select:none}
.phz-pic:focus-visible{z-index:1}
.phz-pic:focus-visible::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 calc(4px/var(--phz-k)) var(--phz-i),inset 0 0 0 calc(7px/var(--phz-k)) var(--phz-p)}
.phz-name{position:absolute;left:0;top:0;margin:0;padding:0 16px;font-size:17px;font-weight:600;letter-spacing:-.02em;line-height:1;white-space:nowrap;pointer-events:none}
.phz-bar{position:absolute;left:50%;bottom:20px;translate:-50% 0;display:flex;padding:4px;border-radius:26px;background:color-mix(in srgb,var(--phz-p) 86%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);box-shadow:0 0 0 1px color-mix(in srgb,var(--phz-i) 10%,transparent),0 6px 24px rgb(0 0 0/.18)}
.phz-bar i{position:absolute;left:0;top:4px;height:44px;border-radius:22px;background:var(--phz-i)}
.phz-bar button{all:unset;box-sizing:border-box;position:relative;height:44px;padding:0 clamp(12px,2.400vw,20px);display:grid;place-items:center;font-size:15px;font-weight:600;cursor:pointer;border-radius:22px;transition:color .12s;-webkit-tap-highlight-color:transparent}
.phz-bar button[data-near]{color:var(--phz-p)}
.phz-bar button:focus-visible{outline:3px solid var(--phz-i);outline-offset:2px}
`;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
type Plan = { x: Float32Array; y: Float32Array; size: number; heads: number[]; high: number; cols: number };

export function PhotoZoom({ groups, levels = LEVELS, defaultLevel = 1, onOpen, height = "min(720px, 86svh)", gap = 4, label = "Photos", ink = "#0c0c0e", paper = "#ffffff", className, style }: PhotoZoomProps) {
  const view = useRef<HTMLDivElement>(null);
  const all = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(defaultLevel);
  const [focus, setFocus] = useState(0);
  const photos = useMemo(() => groups.flatMap((g) => g.photos), [groups]);
  const top = levels.length - 1;
  const s = useRef({ z: defaultLevel, v: 0, goal: defaultLevel, frame: 0, last: 0, w: 0, plans: [] as Plan[], anchor: null as null | { i: number; fy: number; vy: number }, hand: false });

  const plan = useCallback(
    (w: number, k: number): Plan => {
      const cols = w < 640 ? (levels[k]!.narrow ?? Math.max(2, Math.round(levels[k]!.columns * 0.55))) : levels[k]!.columns;
      const g = Math.max(1, gap * (1 - k * 0.2));
      const size = (w - (cols - 1) * g) / cols;
      const head = 56 - k * 6;
      const x = new Float32Array(photos.length);
      const y = new Float32Array(photos.length);
      const heads: number[] = [];
      let i = 0;
      let at = 0;
      for (const group of groups) {
        heads.push(at + head - 24);
        at += head;
        group.photos.forEach((_, n) => {
          x[i] = (n % cols) * (size + g);
          y[i++] = at + Math.floor(n / cols) * (size + g);
        });
        at += Math.ceil(group.photos.length / cols) * (size + g);
      }
      return { x, y, size, heads, high: at + 90, cols };
    },
    [groups, photos, levels, gap],
  );

  /** Everything between two levels is the way from one plan to the other. */
  const between = (z: number) => {
    const { plans } = s.current;
    const a = clamp(Math.floor(z), 0, plans.length - 1);
    const b = Math.min(plans.length - 1, a + 1);
    return { A: plans[a]!, B: plans[b]!, t: clamp(z - a, 0, 1) };
  };
  const reached = useRef(() => {});
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  const draw = useCallback(() => {
    const q = s.current;
    if (!q.plans.length) return;
    const el = view.current;
    if (!el || !all.current) return;
    const { A, B, t } = between(q.z);
    const size = mix(A.size, B.size, t);
    const k = size / 200;
    const high = mix(A.high, B.high, t);
    const box = all.current;
    box.style.height = `${high}px`;
    const tall = el.clientHeight;
    if (q.anchor) {
      const { i, fy, vy } = q.anchor;
      el.scrollTo({ top: mix(A.y[i]!, B.y[i]!, t) + fy * size - vy, behavior: "instant" });
    }
    const from = el.scrollTop - size;
    const to = el.scrollTop + tall;
    box.style.setProperty("--phz-k", String(k));
    const tiles = box.children;
    for (let i = 0; i < photos.length; i++) {
      const y = mix(A.y[i]!, B.y[i]!, t);
      const tile = tiles[i] as HTMLElement;
      const seen = y > from - 40 && y < to + 40;
      if (seen) tile.style.transform = `translate(${mix(A.x[i]!, B.x[i]!, t).toFixed(2)}px,${y.toFixed(2)}px) scale(${k.toFixed(5)})`;
      const show = seen ? "visible" : "hidden";
      if (tile.style.visibility !== show) tile.style.visibility = show;
    }
    for (let g = 0; g < groups.length; g++) (tiles[photos.length + g] as HTMLElement).style.transform = `translateY(${mix(A.heads[g]!, B.heads[g]!, t).toFixed(2)}px)`;
    const buttons = bar.current!.querySelectorAll<HTMLElement>("button");
    const pill = bar.current!.querySelector<HTMLElement>("i")!;
    const [m, n] = [buttons[clamp(Math.floor(q.z), 0, top)]!, buttons[clamp(Math.floor(q.z) + 1, 0, top)]!];
    pill.style.transform = `translateX(${mix(m.offsetLeft, n.offsetLeft, t)}px)`;
    buttons.forEach((b, i) => b.toggleAttribute("data-near", i === Math.round(q.z)));
    pill.style.width = `${mix(m.offsetWidth, n.offsetWidth, t)}px`;
  }, [groups, photos, top]);

  const run = useCallback(() => {
    const q = s.current;
    if (q.frame) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // The hand still moves it; only what it would do by itself is left out.
      if (!q.hand) q.z = q.goal;
      draw();
      if (!q.hand) q.anchor = null;
      return;
    }
    q.last = 0;
    const tick = (now: number) => {
      let dt = q.last ? Math.min(0.04, (now - q.last) / 1000) : 1 / 60;
      q.last = now;
      if (!q.hand) {
        const n = Math.ceil(dt / 0.008);
        dt /= n;
        for (let i = 0; i < n; i++) {
          q.v += ((q.goal - q.z) * 70 - q.v * 16.7) * dt;
          q.z = clamp(q.z + q.v * dt, 0, top);
        }
      }
      const still = !q.hand && Math.abs(q.goal - q.z) < 0.0008 && Math.abs(q.v) < 0.01;
      if (still) [q.z, q.v] = [q.goal, 0];
      draw();
      if (still) {
        q.anchor = null;
        reached.current();
      }
      q.frame = still || q.hand ? 0 : requestAnimationFrame(tick);
    };
    q.frame = requestAnimationFrame(tick);
  }, [draw, top]);

  /** The Tab key has to land on a photo that can be seen. */
  const reach = () => {
    const tiles = all.current!.children;
    if (tiles[focus] === document.activeElement || (tiles[focus] as HTMLElement).style.visibility === "visible") return;
    const { A } = between(s.current.z);
    const i = A.y.findIndex((y) => y >= view.current!.scrollTop);
    if (i >= 0) setFocus(i);
  };
  reached.current = reach;

  /** Holds on to the photo under a point of the view. */
  const grip = useCallback((vx: number, vy: number) => {
    const q = s.current;
    const { A, B, t } = between(q.z);
    const size = mix(A.size, B.size, t);
    const y = vy + view.current!.scrollTop;
    let best = 0;
    let far = Infinity;
    for (let i = 0; i < A.x.length; i++) {
      const d = Math.hypot(mix(A.x[i]!, B.x[i]!, t) + size / 2 - vx, mix(A.y[i]!, B.y[i]!, t) + size / 2 - y);
      if (d < far) [best, far] = [i, d];
    }
    q.anchor = { i: best, fy: clamp((y - mix(A.y[best]!, B.y[best]!, t)) / size, 0, 1), vy };
    return best;
  }, []);

  const go = useCallback(
    (to: number, vx?: number, vy?: number) => {
      const q = s.current;
      const el = view.current!;
      grip(vx ?? el.clientWidth / 2, vy ?? el.clientHeight * 0.42);
      q.goal = clamp(to, 0, top);
      setLevel(q.goal);
      run();
    },
    [grip, run, top],
  );

  useLayoutEffect(() => {
    const seat = () => {
      const q = s.current;
      const w = view.current!.clientWidth;
      if (q.plans.length && w !== q.w && !q.anchor) grip(w / 2, 60);
      q.w = w;
      q.plans = levels.map((_, k) => plan(w, k));
      draw();
      if (!q.frame) q.anchor = null;
    };
    seat();
    const ro = new ResizeObserver(seat);
    ro.observe(view.current!);
    return () => ro.disconnect();
  }, [levels, plan, draw, grip]);

  // Trackpad pinch arrives as a wheel with ctrl. It has to be stopped, or the whole page zooms.
  useEffect(() => {
    const el = view.current!;
    const q = s.current;
    let rest = 0;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) {
        if (q.frame && !q.hand) q.anchor = null;
        return;
      }
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (!q.hand) grip(e.clientX - r.left, e.clientY - r.top);
      q.hand = true;
      q.v = 0;
      q.z = clamp(q.z + clamp(e.deltaY, -40, 40) * 0.011, 0, top);
      run();
      clearTimeout(rest);
      rest = window.setTimeout(() => {
        q.hand = false;
        q.goal = Math.round(q.z);
        setLevel(q.goal);
        run();
      }, 130);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(rest);
      el.removeEventListener("wheel", wheel);
      cancelAnimationFrame(q.frame);
      q.frame = 0;
    };
  }, [grip, run, top]);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ far: number; z: number } | null>(null);
  const pinched = useRef(false);
  const span = () => {
    const [a, b] = [...fingers.current.values()];
    return Math.max(20, Math.hypot(a!.x - b!.x, a!.y - b!.y));
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size === 1) {
      pinched.current = false;
      s.current.anchor = null;
    }
    if (fingers.current.size !== 2) return;
    const r = view.current!.getBoundingClientRect();
    const [a, b] = [...fingers.current.values()];
    grip((a!.x + b!.x) / 2 - r.left, (a!.y + b!.y) / 2 - r.top);
    pinch.current = { far: span(), z: s.current.z };
    pinched.current = true;
    s.current.hand = true;
  };
  const move = (e: PointerEvent) => {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!pinch.current || fingers.current.size < 2) return;
    const q = s.current;
    q.v = 0;
    q.z = clamp(pinch.current.z - Math.log2(span() / pinch.current.far) * 1.25, 0, top);
    run();
  };
  const up = (e: PointerEvent) => {
    fingers.current.delete(e.pointerId);
    if (!pinch.current || fingers.current.size > 1) return;
    pinch.current = null;
    const q = s.current;
    q.hand = false;
    q.goal = Math.round(q.z);
    setLevel(q.goal);
    run();
  };

  const key = (e: KeyboardEvent) => {
    if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      return go(level + (e.key === "-" ? 1 : -1));
    }
    if (!(e.target as HTMLElement).classList.contains("phz-pic")) return;
    const { cols } = s.current.plans[level]!;
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = clamp(focus + by, 0, photos.length - 1);
    // A zoom that is still settling must not pull the view back.
    s.current.anchor = null;
    [s.current.z, s.current.v] = [s.current.goal, 0];
    setFocus(to);
    const P = s.current.plans[level]!;
    const el = view.current!;
    const y = P.y[to]!;
    if (y < el.scrollTop + 60) el.scrollTo({ top: y - 60, behavior: "instant" });
    else if (y + P.size > el.scrollTop + el.clientHeight - 90) el.scrollTo({ top: y + P.size - el.clientHeight + 90, behavior: "instant" });
    draw();
    (all.current!.children[to] as HTMLElement).focus({ preventScroll: true });
  };

  return (
    <section aria-label={label} className={`phz ${className ?? ""}`} style={{ "--phz-i": ink, "--phz-p": paper, "--phz-h": height, ...style } as CSSProperties} onKeyDown={key}>
      <style href="aceternal-photozoom" precedence="default">
        {CSS}
      </style>
      <div ref={view} className="phz-view" onScroll={() => {
          if (s.current.frame) return;
          draw();
          reach();
        }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div ref={all} className="phz-all">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="phz-pic"
              aria-label={p.alt}
              tabIndex={i === focus ? 0 : -1}
              onFocus={() => setFocus(i)}
              onClick={(e) => {
                if (pinched.current) return;
                if (level === 0) return onOpen ? onOpen(p) : undefined;
                const r = view.current!.getBoundingClientRect();
                const t = e.currentTarget.getBoundingClientRect();
                go(level - 1, t.left + t.width / 2 - r.left, t.top + t.height / 2 - r.top);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" draggable={false} decoding="async" />
            </button>
          ))}
          {groups.map((g) => (
            <h3 key={g.label} className="phz-name">
              {g.label}
            </h3>
          ))}
        </div>
      </div>
      <div ref={bar} className="phz-bar" role="group" aria-label="Zoom">
        <i aria-hidden="true" />
        {levels.map((l, i) => (
          <button key={l.label} type="button" aria-pressed={i === level} onClick={() => go(i)}>
            {l.label}
          </button>
        ))}
      </div>
    </section>
  );
}
