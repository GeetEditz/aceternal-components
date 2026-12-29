"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ZOOM, film } from "@/lib/film";

type Item = { slug: string; title: string; demo: string };
const zoom = (slug: string) => ZOOM[slug] ?? 0.7;
const LONG = 8000; // ms each one plays

/*
  Names, and a player beside them that goes through the list by itself. Point at a name and that one plays.
  Like a film, except that it is the component itself.
*/
export function Newest({ items }: { items: Item[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false); // somebody is pointing at a name
  const [playing, setPlaying] = useState(true);
  const [all, setAll] = useState(false);
  const [ready, setReady] = useState<string[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const load = new IntersectionObserver(([e]) => { setNear(e!.isIntersecting); if (!e!.isIntersecting) { setReady([]); setAll(false); } }, { rootMargin: "500px" });
    const run = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.35 });
    load.observe(box.current!);
    run.observe(box.current!);
    return () => { load.disconnect(); run.disconnect(); };
  }, []);

  const { slug, title } = items[now]!;
  const up = ready.includes(slug);
  const rolling = playing && seen && up;

  useEffect(() => {
    if (!rolling) return;
    const doc = box.current?.querySelector<HTMLIFrameElement>(`iframe[data-film="${slug}"]`)?.contentDocument;
    return doc ? film(slug, doc) : undefined;
  }, [rolling, slug]);

  useEffect(() => {
    if (!rolling || held) return;
    const t = setTimeout(() => setNow((n) => (n + 1) % items.length), LONG);
    return () => clearTimeout(t);
  }, [rolling, held, now, items.length]);

  const show = (i: number) => { setNow(i); setHeld(true); setAll(true); };
  const wanted = (i: number) => near && (all || i === now || (up && i === (now + 1) % items.length) || ready.includes(items[i]!.slug));

  return (
    <div ref={box} className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <ul className="max-lg:order-2" onPointerLeave={() => setHeld(false)} onBlur={() => setHeld(false)}>
        {items.map((c, i) => (
          <li key={c.slug} onPointerEnter={(e) => e.pointerType === "mouse" && show(i)} onFocus={(e) => e.target.matches(":focus-visible") && show(i)}>
            <Link href={`/components/${c.slug}/`} className={`relative block py-[0.13em] text-[clamp(2.6rem,5.8vw,5.6rem)] leading-[1.02] font-black tracking-[-0.06em] transition-colors duration-300 ${i === now ? "text-white" : "text-white/40"}`}>{c.title}</Link>
          </li>
        ))}
      </ul>

      <div className="relative">
        <div aria-hidden className="relative aspect-[4/3] overflow-hidden max-sm:aspect-[4/5] rounded-[24px] bg-white text-black">
          {!up ? <span className="absolute inset-0 grid place-items-center text-[28px] font-extrabold tracking-[-0.04em] opacity-40">{title}</span> : null}
          {items.map((c, i) => wanted(i) ? (
            <iframe
              key={c.slug}
              data-film={c.slug}
              src={c.demo}
              title={`${c.title} preview`}
              tabIndex={-1}
              onLoad={() => setTimeout(() => setReady((r) => (r.includes(c.slug) ? r : [...r, c.slug])), 250)}
              className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-300 ${i === now && up ? "z-10 opacity-100" : "opacity-0"}`}
              style={{ width: `calc(${100 / zoom(c.slug)}% + 2px)`, height: `calc(${100 / zoom(c.slug)}% + 2px)`, transform: `scale(${zoom(c.slug)})` }}
            />
          ) : null)}
        </div>
        <div className="mt-4 flex items-center gap-4">
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/10">
            <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden>{playing ? <path d="M5 3.500h3.500v13H5zM11.500 3.500H15v13h-3.500z" /> : <path d="M6 3l11 7-11 7z" />}</svg>
          </button>
          <div aria-hidden className="flex flex-1 gap-1.5">
            {items.map((c, i) => (
              <span key={c.slug} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                {i < now ? <span className="block size-full bg-white" /> : i === now ? <span key={`${now}-${held}`} className="block size-full origin-left bg-white" style={rolling && !held ? { animation: `reel ${LONG}ms linear both` } : held ? undefined : { transform: "scaleX(0)" }} /> : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
