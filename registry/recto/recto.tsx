"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/*
  Recto: a picture with a back. Press it and it turns over, and the pictures that belong to it fly out from behind and
  stay in the air around it. Press again, and they go back in. React only.
*/

export type RectoPicture = {
  src: string;
  /** Centre, counted from the middle of the card. 1 is the width of the card. */
  x: number;
  y: number;
  /** Width and height, in the same measure. */
  w: number;
  h: number;
  /** Which part of the picture is seen: "50% 50%". */
  at?: string;
};

export type RectoProps = {
  src: string;
  alt: string;
  /** What stands on the back. */
  children: ReactNode;
  pictures: RectoPicture[];
  /** Width of the card in px. It gets smaller by itself where there is no room. */
  width?: number;
  /** Width divided by height. */
  ratio?: number;
  defaultOpen?: boolean;
  onChange?: (open: boolean) => void;
  /** Dots on the ground behind it. */
  dots?: boolean;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.rct{position:relative;display:grid;place-items:center;width:100%;height:100%;min-height:calc(var(--w)*1px*2);overflow:hidden;isolation:isolate;perspective:1100px}
.rct-d{position:absolute;z-index:-2;inset:0;background:radial-gradient(circle,#00000024 1px,#0000 1.400px) 50% 50%/18px 18px;-webkit-mask:radial-gradient(closest-side,#000 55%,#0000);mask:radial-gradient(closest-side,#000 55%,#0000);pointer-events:none}
.rct-p{position:absolute;z-index:-1;left:50%;top:50%;object-fit:cover;border-radius:calc(var(--w)*.052px);opacity:0;will-change:transform,opacity;pointer-events:none;-webkit-user-select:none;user-select:none}
.rct-c{position:relative;width:calc(var(--w)*1px);height:calc(var(--h)*1px);padding:0;border:0;background:none;color:inherit;font:inherit;text-align:center;cursor:pointer;transform-style:preserve-3d;will-change:transform;outline:none;-webkit-tap-highlight-color:transparent}
.rct-f,.rct-b{position:absolute;inset:0;border-radius:calc(var(--w)*.081px);overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 calc(var(--w)*.1px) calc(var(--w)*.17px) calc(var(--w)*-.03px) #16202840}
.rct-f img{width:100%;height:100%;object-fit:cover;display:block;-webkit-user-select:none;user-select:none}
.rct-f svg{position:absolute;right:7%;top:5.500%;width:calc(var(--w)*.062px);height:calc(var(--w)*.062px);padding:calc(var(--w)*.012px);border-radius:50%;background:#ffffff26;stroke:#fff;stroke-width:1.600;stroke-linecap:round;transition:background-color .25s,rotate .5s cubic-bezier(.3,1.4,.5,1)}
.rct-b{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 11%;transform:rotateY(180deg);background:#a9bcc6;color:#3c474d}
.rct-b i{position:absolute;border-radius:50%;filter:blur(calc(var(--w)*.1px));animation:rct 11s ease-in-out infinite alternate}
.rct-b i:nth-child(1){left:-20%;top:-10%;width:105%;height:62%;background:#eff2f3}
.rct-b i:nth-child(2){left:18%;bottom:-6%;width:62%;height:34%;background:#6c7579;animation-delay:-4s;animation-duration:14s}
.rct-b i:nth-child(3){right:-30%;top:-14%;width:62%;height:46%;background:#9fc0d2;animation-delay:-8s}
.rct-b>div{position:relative;width:100%}
.rct-c:focus-visible .rct-f,.rct-c:focus-visible .rct-b{outline:3px solid #2f6bff;outline-offset:3px}
@media (hover:hover){.rct-c:hover .rct-f svg{background:#ffffff52;rotate:90deg}}
@keyframes rct{to{transform:translate(9%,11%) scale(1.18)}}
@media (prefers-reduced-motion:reduce){.rct *{animation:none!important;transition:none!important}}
`;

export function Recto({ src, alt, children, pictures, width = 288, ratio = 0.797, defaultOpen = false, onChange, dots = true, className, style }: RectoProps) {
  const [open, setOpen] = useState(defaultOpen), [W, setW] = useState(width);
  const box = useRef<HTMLDivElement>(null), card = useRef<HTMLButtonElement>(null), wake = useRef(() => {});
  const m = useRef({ r: defaultOpen ? 1 : 0, rv: 0, s: defaultOpen ? 1 : 0, sv: 0, to: defaultOpen ? 1 : 0, px: 0, py: 0, x: 0, y: 0 });

  useEffect(() => {
    const el = box.current!, c = m.current, pics = [...el.querySelectorAll<HTMLElement>(".rct-p")], still = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = Math.max(0.1, ...pictures.map((q) => Math.abs(q.x) + q.w * 0.3)), high = Math.max(0.1, ...pictures.map((q) => Math.abs(q.y) + q.h * 0.3));
    let raf = 0, last = 0, seen = true;
    const draw = (t: number) => {
      const w = Math.min(width, el.clientWidth * 0.56);
      // Where it is narrow they come closer at the sides, and go further up and down.
      const fx = Math.min(1, el.clientWidth / 2 / (wide * w)), fy = Math.max(1, Math.min(1.35, el.clientHeight / 2 / (high * w)));
      const turn = Math.sin(Math.max(0, Math.min(1, c.r)) * Math.PI);
      // It leans while it turns, as if a hand had pushed it at the corner.
      card.current!.style.transform = `translateZ(${(turn * 40).toFixed(1)}px) rotateX(${(c.y * -5 + turn * 7).toFixed(2)}deg) rotateY(${(c.r * -180 + c.x * 7).toFixed(2)}deg) rotateZ(${(turn * (c.to ? -7 : 5)).toFixed(2)}deg)`;
      pics.forEach((p, i) => {
        const q = pictures[i]!, far = q.w * 1.9, f = 0.26 + 0.74 * c.s, k = still.matches ? 0 : t / 1000;
        const x = (q.x * fx * f + Math.sin(k * 0.5 + i * 2.1) * 0.018 - c.x * far * 0.09) * w, y = (q.y * (fx < 1 ? fy : 1) * f + Math.cos(k * 0.43 + i * 1.7) * 0.022 - c.y * far * 0.09) * w;
        p.style.transform = `translate(-50%,-50%) translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${(0.72 + 0.28 * Math.min(1.1, c.s)).toFixed(3)})`;
        p.style.opacity = Math.max(0, Math.min(1, (c.s - 0.08) * 1.5)).toFixed(3);
      });
    };
    const run = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
      last = t;
      // The pictures wait until the card stands on its edge.
      const out = c.to ? (c.r > 0.5 || c.s > 0.5 ? 1 : 0) : 0;
      for (let i = 0; i < 3; i++) {
        const go = c.to ? true : c.s < 0.72;
        if (go) { c.rv += ((c.to - c.r) * 62 - c.rv * 11.5) * (dt / 3); c.r += c.rv * (dt / 3); }
        c.sv += ((out - c.s) * (out ? 74 : 110) - c.sv * (out ? 11.8 : 19)) * (dt / 3); c.s += c.sv * (dt / 3);
      }
      c.x += (c.px - c.x) * (1 - Math.exp(-dt * 6)); c.y += (c.py - c.y) * (1 - Math.exp(-dt * 6));
      if (still.matches) { c.r = c.s = c.to; c.rv = c.sv = 0; c.x = c.y = 0; }
      draw(t);
      const calm = Math.abs(c.to - c.r) + Math.abs(c.to - c.s) + Math.abs(c.rv) + Math.abs(c.sv) + Math.abs(c.px - c.x) + Math.abs(c.py - c.y) < 0.004;
      if (calm) { c.r = c.s = c.to; }
      raf = seen && (!calm || (c.to && !still.matches)) ? requestAnimationFrame(run) : 0;
    };
    wake.current = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(run); } };
    const ro = new ResizeObserver(() => { setW(Math.min(width, el.clientWidth * 0.56)); wake.current(); });
    const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen) wake.current(); });
    ro.observe(el); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [width, pictures]);

  const turn = (o: boolean) => { if (o === open) return; setOpen(o); m.current.to = o ? 1 : 0; onChange?.(o); wake.current(); };
  const look = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = box.current!.getBoundingClientRect();
    m.current.px = ((e.clientX - r.left) / r.width) * 2 - 1; m.current.py = ((e.clientY - r.top) / r.height) * 2 - 1; wake.current();
  };
  return (
    <div ref={box} className={className ? `rct ${className}` : "rct"} style={{ "--w": W, "--h": W / ratio, ...style } as CSSProperties} onPointerMove={look} onPointerLeave={() => { m.current.px = m.current.py = 0; wake.current(); }} onKeyDown={(e) => { if (e.key === "Escape") turn(false); }}>
      <style href="recto" precedence="default">{CSS}</style>
      {dots ? <div className="rct-d" /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {pictures.map((p, i) => <img key={i} className="rct-p" src={p.src} alt="" draggable={false} style={{ width: p.w * W, height: p.h * W, objectPosition: p.at }} />)}
      <button ref={card} type="button" className="rct-c" aria-expanded={open} aria-label={open ? undefined : alt} onClick={() => turn(!open)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="rct-f" aria-hidden={open}><img src={src} alt="" draggable={false} /><svg viewBox="0 0 12 12" aria-hidden><path d="M6 1.500v9M1.500 6h9" /></svg></span>
        <span className="rct-b" aria-hidden={!open}><i /><i /><i /><div>{children}</div></span>
      </button>
    </div>
  );
}
