"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/*
  A demo, running, behind glass. When src changes the old one stays until the new one is ready, so it never
  flashes. Demos that live on scrolling are scrolled for you, slowly down and back up.
*/
export function LivePreview({ src, title, zoom = 0.5, className = "", onShow, children }: { src: string; title: string; zoom?: number; className?: string; /** Called with the page of the demo that is now in front. */ onShow?: (w: Window) => (() => void) | void; /** Shown until the demo is running, instead of its name. */ children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [layers, setLayers] = useState<{ src: string; title: string; ready: boolean }[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e!.isIntersecting), { rootMargin: "200px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  // Wait until the pointer has settled before loading anything.
  useEffect(() => {
    if (!near) return;
    const t = setTimeout(() => {
      setLayers((l) => (l.at(-1)?.src === src ? l : [...l.filter((x) => x.ready).slice(-1), { src, title, ready: false }]));
    }, 140);
    return () => clearTimeout(t);
  }, [near, src, title]);

  const top = layers.at(-1);
  const ready = top?.ready ? top.src : null;

  // Play the page of the demo in front.
  useEffect(() => {
    if (!near || !ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = box.current?.querySelector<HTMLIFrameElement>("iframe:last-of-type")?.contentWindow;
    if (!w) return;
    let raf = 0;
    let at = 0;
    let way = 1;
    let rest = 900;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last);
      last = now;
      const page = w.document?.documentElement;
      const max = page ? page.scrollHeight - w.innerHeight : 0;
      if (max < w.innerHeight * 0.3) return;
      if ((rest -= dt) > 0) return;
      at += way * dt * Math.max(0.3, max / 18000);
      if (at >= max || at <= 0) {
        at = Math.min(max, Math.max(0, at));
        way = -way;
        rest = 1200;
      }
      w.scrollTo({ top: at, behavior: "instant" });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [near, ready]);

  useEffect(() => {
    if (!near || !ready || !onShow) return;
    const w = box.current?.querySelector<HTMLIFrameElement>("iframe:last-of-type")?.contentWindow;
    return w ? onShow(w) : undefined;
  }, [near, ready, onShow]);

  const size = `calc(${100 / zoom}% + 2px)`; // a little over the edge, so that no line shows there
  return (
    <div ref={box} aria-hidden className={`relative overflow-hidden ${className}`}>
      {children ?? (!ready ? <span className="absolute inset-0 grid place-items-center text-2xl font-extrabold tracking-[-0.035em] opacity-40">{title}</span> : null)}
      {layers.map((l) => (
        <iframe
          key={l.src}
          src={l.src}
          title={`${l.title} preview`}
          tabIndex={-1}
          onLoad={() => setTimeout(() => setLayers((a) => (a.at(-1)?.src === l.src ? [{ ...l, ready: true }] : a)), 250)}
          className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white ${l.ready ? "" : "opacity-0"}`}
          style={{ width: size, height: size, transform: `scale(${zoom})` }}
        />
      ))}
      <span
        className={`absolute bottom-0 left-0 h-[3px] bg-current transition-[width,opacity] ${
          top && !top.ready ? "w-4/5 opacity-100 duration-[2500ms] ease-out" : "w-full opacity-0 duration-300"
        }`}
      />
    </div>
  );
}
