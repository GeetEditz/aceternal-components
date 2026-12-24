"use client";

/*
  Rebuild: a page transition that takes the old page apart and builds the new one from it. Every line of text turns
  into a bar, bars and boxes slide into the layout of the next page, and there they turn into words again. It reads
  both pages by itself, so nothing has to be marked. Self-contained: React only.
*/

import { Component, createRef, type CSSProperties, type ReactNode } from "react";

export type RebuildProps = {
  /** Changes when the page changes, such as the path. */
  view: string;
  children: ReactNode;
  /** 1 is about a second and a half. */
  speed?: number;
  /** Paints all bars in one colour. By default every bar has the colour of its words. */
  color?: string;
  onDone?: () => void;
  className?: string;
  style?: CSSProperties;
};

type Piece = { x: number; y: number; w: number; h: number; color: string; round: number };
type Shot = { bars: Piece[]; boxes: Piece[]; back: string; copy: HTMLElement; at: DOMRect; y: number };

const CLEAR = /^(transparent|rgba\(.*, 0\))$/;
const MOVE = "cubic-bezier(.72,0,.18,1)";
const CSS = `
.rbd-layer{position:fixed;overflow:hidden;z-index:2147483000;pointer-events:none;contain:strict}
.rbd-layer>*{position:absolute;left:0;top:0}
.rbd-layer i{display:block;transform-origin:0 0;will-change:transform,width,height}
`;

/* The colour behind an element, also when it comes from further up. */
const behind = (el: Element | null): string => {
  for (let n = el; n; n = n.parentElement) {
    const c = getComputedStyle(n).backgroundColor;
    if (!CLEAR.test(c)) return c;
  }
  return "#ffffff";
};

/* The middle colour of a picture, if the browser lets us look. */
const tone = (el: Element): string => {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const g = c.getContext("2d")!;
    g.drawImage(el as HTMLImageElement, 0, 0, 1, 1);
    const [r, k, b, a] = g.getImageData(0, 0, 1, 1).data;
    if (a) return `rgb(${r},${k},${b})`;
  } catch {}
  return "#b9b9c0";
};

/* A page as lines of text and boxes, as far as it is on screen. */
const read = (root: HTMLElement, color?: string): { bars: Piece[]; boxes: Piece[] } => {
  const bars: Piece[] = [];
  const boxes: Piece[] = [];
  const page = root.getBoundingClientRect();
  const seen = (r: DOMRect) => r.width > 3 && r.height > 3 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n: Node | null = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === 3) {
      const up = n.parentElement!;
      if (!n.textContent!.trim() || up.closest("svg, script, style, noscript")) continue;
      const s = getComputedStyle(up);
      if (s.visibility === "hidden" || s.opacity === "0") continue;
      const size = parseFloat(s.fontSize);
      range.selectNodeContents(n);
      let last: Piece | undefined;
      for (const r of range.getClientRects()) {
        if (!seen(r)) continue;
        const h = Math.min(r.height, size * 0.84);
        const y = r.top + (r.height - h) / 2;
        // Pieces of one line are one bar.
        if (last && Math.abs(last.y - y) < h / 2) last.w = Math.max(last.x + last.w, r.right) - last.x;
        else bars.push((last = { x: r.left, y, w: r.width, h, color: color ?? s.color, round: 0 }));
      }
      continue;
    }
    const el = n as HTMLElement;
    const picture = /^(img|video|canvas|svg)$/i.test(el.tagName);
    if (!picture && el.closest("svg")) continue;
    const s = getComputedStyle(el);
    const c = picture ? "" : s.backgroundColor;
    // Rules between rows travel too. A border all the way round belongs to its box.
    if (!picture && !parseFloat(s.borderLeftWidth)) {
      const b = el.getBoundingClientRect();
      for (const [style, size, paint, top] of [[s.borderTopStyle, s.borderTopWidth, s.borderTopColor, true], [s.borderBottomStyle, s.borderBottomWidth, s.borderBottomColor, false]] as const) {
        const h = parseFloat(size);
        if (style === "none" || !h || b.width < 24 || CLEAR.test(paint) || b.bottom < 0 || b.top > innerHeight) continue;
        boxes.push({ x: b.left, y: top ? b.top : b.bottom - h, w: b.width, h, color: paint, round: 0 });
      }
    }
    if (!picture && CLEAR.test(c)) continue;
    const r = el.getBoundingClientRect();
    // Something as large as the page is a background, not a box.
    if (!seen(r) || s.visibility === "hidden" || (r.width >= page.width - 2 && r.height >= Math.min(innerHeight, page.height) - 2)) continue;
    boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height, color: picture ? (/svg/i.test(el.tagName) ? s.color : tone(el)) : c, round: Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.height / 2, r.width / 2) });
  }
  const order = (a: Piece, b: Piece) => a.y - b.y || a.x - b.x;
  return { bars: bars.sort(order).slice(0, 110), boxes: boxes.slice(0, 60) };
};

export class Rebuild extends Component<RebuildProps> {
  root = createRef<HTMLDivElement>();
  layer = createRef<HTMLDivElement>();
  timers: ReturnType<typeof setTimeout>[] = [];

  /* The last moment at which the old page is still there. */
  getSnapshotBeforeUpdate(before: RebuildProps): Shot | null {
    const el = this.root.current;
    if (before.view === this.props.view || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    this.clean();
    const copy = el.cloneNode(true) as HTMLElement;
    copy.inert = true;
    // A copied canvas is empty, so its picture is copied as well.
    const drawn = copy.querySelectorAll("canvas");
    el.querySelectorAll("canvas").forEach((c, i) => {
      if (c.width && c.height) drawn[i]?.getContext("2d")?.drawImage(c, 0, 0);
    });
    copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    const [first, page] = [el.firstElementChild, el.getBoundingClientRect()];
    const r = first?.getBoundingClientRect();
    const back = behind(r && r.width >= page.width - 2 ? first : el);
    return { ...read(el, this.props.color), back, copy, at: page, y: scrollY };
  }

  componentDidUpdate(_: RebuildProps, __: unknown, shot: Shot | null) {
    if (shot) this.play(shot);
  }
  componentWillUnmount() {
    this.clean();
  }
  clean() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.layer.current?.replaceChildren();
    if (this.layer.current) this.layer.current.style.display = "none";
    if (this.root.current) this.root.current.style.opacity = this.shown();
  }
  shown() {
    return String(this.props.style?.opacity ?? "");
  }

  play(old: Shot) {
    const [root, layer] = [this.root.current, this.layer.current];
    if (!root || !layer) return;
    const k = 1 / (this.props.speed || 1);
    const [cover, move, late] = [250 * k, 720 * k, 130 * k];
    const wait = (f: () => void, t: number) => this.timers.push(setTimeout(f, t));
    // The window onto the page: the old page lies in it, exactly where it was.
    const frame = (r: DOMRect) => {
      const [l, t] = [Math.max(0, r.left), Math.max(0, r.top)];
      Object.assign(layer.style, { display: "block", left: `${l}px`, top: `${t}px`, width: `${Math.min(innerWidth, r.right) - l}px`, height: `${Math.max(0, Math.min(innerHeight, r.bottom) - t)}px` });
      return [l, t] as const;
    };
    const [fx, fy] = frame(old.at);
    const back = document.createElement("div");
    Object.assign(back.style, { width: "200vw", height: "200vh", background: old.back });
    const [low, high] = [document.createElement("div"), document.createElement("div")];
    Object.assign(old.copy.style, { position: "absolute", left: `${old.at.left - fx}px`, top: `${old.at.top - fy}px`, width: `${old.at.width}px`, height: `${old.at.height}px`, margin: "0" });
    layer.replaceChildren(back, low, old.copy, high);
    // See-through and not hidden, so that the focus stays where it is.
    root.style.opacity = "0";
    const make = (p: Piece, into: HTMLElement) => {
      const i = document.createElement("i");
      Object.assign(i.style, { position: "absolute", left: "0", top: "0", width: `${p.w}px`, height: `${p.h}px`, background: p.color, borderRadius: `${p.round}px`, transform: `translate(${p.x - fx}px, ${p.y - fy}px)` });
      into.append(i);
      return i;
    };
    // First the lines are painted over, from the top down.
    const tall = Math.max(1, old.at.height < innerHeight ? old.at.height : innerHeight);
    const later = (y: number, top: number) => Math.max(0, Math.min(1, (y - Math.max(0, top)) / tall)) * late;
    const paint = old.bars.map((p) => {
      const i = make(p, high);
      i.animate([{ width: "0px" }, { width: `${p.w}px` }], { duration: cover, delay: later(p.y, old.at.top), easing: "cubic-bezier(.6,0,.2,1)", fill: "backwards" });
      return i;
    });

    wait(() => {
      const now = root.getBoundingClientRect();
      const next = read(root, this.props.color);
      const first = root.firstElementChild;
      const to = behind(first && first.getBoundingClientRect().width >= now.width - 2 ? first : root);
      paint.forEach((i) => i.remove());
      old.copy.remove();
      const [w, h] = [layer.style.width, layer.style.height];
      frame(now);
      const [dx, dy] = [Math.max(0, now.left) - fx, Math.max(0, now.top) - fy];
      layer.animate([{ width: w, height: h }, { width: layer.style.width, height: layer.style.height }], { duration: move, easing: MOVE });
      // The new ground slides up behind everything.
      if (to !== old.back) {
        const ground = document.createElement("div");
        Object.assign(ground.style, { width: "100%", height: "100%", background: to });
        back.after(ground);
        ground.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: move * 0.8, delay: move * 0.12, easing: MOVE, fill: "both" });
        wait(() => ground.remove(), move + late + 20);
      }
      const send = (from: Piece[], goal: Piece[], into: HTMLElement) => {
        const n = Math.max(from.length, goal.length);
        const out: [HTMLElement, Piece][] = [];
        for (let i = 0; i < n; i++) {
          // With too many on one side, several join into one, or one splits into several.
          const b = goal[Math.floor((i * goal.length) / n)];
          const a = from[Math.floor((i * from.length) / n)] ?? { ...b!, w: 0 };
          const z = b ?? { ...a, w: 0 };
          const el = make(a, into);
          const at = (p: Piece, q: Piece) => `translate(${p.x - fx - dx}px, ${q.y - fy - dy}px)`;
          // First sideways, then up or down: like something with rails.
          el.animate(
            [
              { transform: at(a, a), width: `${a.w}px`, height: `${a.h}px`, borderRadius: `${a.round}px`, easing: MOVE },
              { transform: at(z, a), width: `${z.w}px`, height: `${a.h}px`, borderRadius: `${z.round}px`, offset: 0.5, easing: MOVE },
              { transform: at(z, z), width: `${z.w}px`, height: `${z.h}px`, borderRadius: `${z.round}px` },
            ],
            { duration: move, delay: (i / n) * late, fill: "both" },
          );
          // The colour turns quickly, as the ground passes.
          el.animate([{ backgroundColor: a.color }, { backgroundColor: a.color, offset: 0.46 }, { backgroundColor: z.color, offset: 0.58 }, { backgroundColor: z.color }], { duration: move, delay: (i / n) * late, fill: "both" });
          if (b) out.push([el, b]);
        }
        return out;
      };
      send(old.boxes, next.boxes, low);
      const lines = send(old.bars, next.bars, high);

      wait(() => {
        // The new page is there; the bars draw back from its words.
        root.style.opacity = this.shown();
        back.remove();
        low.remove();
        lines.forEach(([el, p]) => {
          const x = p.x - fx - dx;
          const y = p.y - fy - dy;
          el.getAnimations().forEach((a) => a.cancel());
          el.animate([{ transform: `translate(${x}px, ${y}px)`, width: `${p.w}px`, height: `${p.h}px`, backgroundColor: p.color }, { transform: `translate(${x + p.w}px, ${y}px)`, width: "0px", height: `${p.h}px`, backgroundColor: p.color }], { duration: cover * 1.25, delay: later(p.y, now.top), easing: "cubic-bezier(.6,0,.2,1)", fill: "both" });
        });
        wait(() => {
          this.clean();
          this.props.onDone?.();
        }, cover * 1.25 + late + 30);
      }, move + late + 20);
    }, cover + late + 20);
  }

  render() {
    const { children, className, style } = this.props;
    return (
      <>
        <div ref={this.root} className={className} style={style}>
          {children}
        </div>
        <div ref={this.layer} className="rbd-layer" aria-hidden style={{ display: "none" }} />
        <style href="aceternal-rebuild" precedence="default">{CSS}</style>
      </>
    );
  }
}
