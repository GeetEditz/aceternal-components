"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";

type Item = { slug: string; title: string; isNew: boolean };
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const row = "relative block truncate rounded-[10px] px-3 py-[7px] text-[15px] leading-5 tracking-[-0.01em] transition-colors duration-200";

/*
  Left navigation of the docs: find a component by name, or run down the alphabet. One highlight glides to
  whatever is pointed at and back to the page you are on, and the list has a scroll handle of its own.
*/
export function DocsSidebar({ items }: { items: Item[] }) {
  const path = usePathname().replace(/\/?$/, "/");
  const router = useRouter();
  const list = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const grab = useRef<number | null>(null);
  const [q, setQ] = useState("");
  const [drag, setDrag] = useState(false);

  const groups = useMemo(() => {
    const s = q.toLowerCase().replace(/\s+/g, "");
    const m = new Map<string, Item[]>();
    for (const i of [...items].sort((a, b) => a.title.localeCompare(b.title))) {
      if (s && !i.title.toLowerCase().replace(/\s+/g, "").includes(s) && !i.slug.includes(s)) continue;
      const k = i.title[0]!.toUpperCase();
      m.set(k, [...(m.get(k) ?? []), i]);
    }
    return [...m];
  }, [items, q]);

  /** Slide the highlight to a link, or back to the current page. */
  const light = useCallback((to?: HTMLElement | null) => {
    const el = to ?? list.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const p = pill.current;
    if (!p) return;
    if (!el) { p.style.opacity = "0"; return; }
    const a = el.getBoundingClientRect(), b = p.parentElement!.getBoundingClientRect();
    if (p.style.opacity !== "1") { p.style.transition = "none"; requestAnimationFrame(() => (p.style.transition = "")); }
    p.style.opacity = "1";
    p.style.width = `${a.width}px`;
    p.style.height = `${a.height}px`;
    p.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px)`;
  }, []);

  /** Put the scroll handle where the list is. */
  const place = useCallback(() => {
    const l = list.current, t = track.current, h = thumb.current;
    if (!l || !t || !h) return;
    const over = l.scrollHeight - l.clientHeight;
    t.style.visibility = over > 1 ? "" : "hidden";
    l.style.setProperty("--a", `${Math.min(28, l.scrollTop)}px`);
    l.style.setProperty("--z", `${Math.min(28, Math.max(0, over - l.scrollTop))}px`);
    if (over <= 1) return;
    const size = Math.max(36, (l.clientHeight / l.scrollHeight) * t.clientHeight);
    h.style.height = `${size}px`;
    h.style.transform = `translateY(${(l.scrollTop / over) * (t.clientHeight - size)}px)`;
    if (grab.current !== null && bubble.current) {
      const at = l.getBoundingClientRect().top + (l.scrollTop / over) * l.clientHeight;
      let k = "";
      for (const g of l.querySelectorAll<HTMLElement>("[data-letter]")) if (!k || g.getBoundingClientRect().top <= at + 1) k = g.dataset.letter!;
      bubble.current.textContent = k;
    }
  }, []);

  // Bring the current page into the list's view: in the middle at first, and later only if it is out of sight.
  const first = useRef(true);
  const finding = q.trim() !== "";
  useLayout(() => {
    if (finding) { first.current = true; return; }
    const l = list.current!;
    const el = l.querySelector<HTMLElement>('[aria-current="page"]');
    if (el) {
      const y = el.getBoundingClientRect().top - l.getBoundingClientRect().top;
      if (y < 30 || y > l.clientHeight - 60) l.scrollTo({ top: l.scrollTop + y - l.clientHeight / 2, behavior: first.current ? "instant" : "smooth" });
    }
    first.current = false;
    light();
    place();
  }, [path, finding, light, place]);

  useLayout(() => { light(); place(); }, [groups, light, place]);

  useEffect(() => {
    const ro = new ResizeObserver(() => { place(); light(); });
    ro.observe(list.current!);
    return () => ro.disconnect();
  }, [place, light]);

  const pull = (e: PointerEvent) => {
    if (grab.current === null) return;
    const l = list.current!, t = track.current!.getBoundingClientRect(), size = thumb.current!.offsetHeight;
    l.scrollTop = ((e.clientY - t.top - grab.current) / (t.height - size)) * (l.scrollHeight - l.clientHeight);
  };

  const link = (href: string, label: string, isNew = false) => (
    <Link
      href={href}
      prefetch={false}
      aria-current={path === href ? "page" : undefined}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") { light(e.currentTarget); router.prefetch(href); } }}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && light(e.currentTarget)}
      className={`${row} -outline-offset-2 ${path === href ? "font-semibold text-white" : "text-neutral-400 hover:text-white"}`}
    >
      {label}
      {isNew ? <span className="ml-2 text-[13px] font-semibold text-sky-400">New</span> : null}
    </Link>
  );

  return (
    <nav aria-label="Documentation" className="flex h-full flex-col">
      <label className="flex h-11 shrink-0 items-center gap-2.5 rounded-[14px] bg-white/[0.07] px-3.5 text-neutral-400 transition-colors focus-within:bg-white/[0.12] hover:bg-white/10">
        <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.500-3.500" />
        </svg>
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); list.current!.scrollTop = 0; }}
          onKeyDown={(e) => {
            const hit = groups[0]?.[1][0];
            if (e.key === "Escape") setQ("");
            else if (e.key === "Enter" && q.trim() && hit) { router.push(`/components/${hit.slug}/`); setQ(""); }
          }}
          placeholder="Find a component"
          aria-label="Find a component"
          autoComplete="off"
          spellCheck={false}
          className="w-full min-w-0 bg-transparent text-[15px] text-white outline-none placeholder:text-neutral-400"
        />
      </label>

      <div className="relative mt-3 min-h-0 flex-1">
        <div
          ref={list}
          onScroll={place}
          onPointerLeave={() => light()}
          onBlur={() => light()}
          className="no-scrollbar h-full overflow-y-auto overscroll-contain pr-4"
          style={{ maskImage: "linear-gradient(transparent, #000 var(--a, 0px), #000 calc(100% - var(--z, 0px)), transparent)" }}
        >
          <div className="relative py-1">
            <span ref={pill} aria-hidden className="absolute top-0 left-0 rounded-[10px] bg-white/[0.12] opacity-0 transition-[transform,width,height] duration-300 ease-snap" />
            {q.trim() ? null : <div className="mb-3 pl-6">{link("/components/introduction/", "Introduction")}</div>}
            {groups.map(([k, of]) => (
              <div key={k} data-letter={k} className="mb-3 grid grid-cols-[24px_minmax(0,1fr)]">
                <span aria-hidden className="sticky top-1 self-start py-[7px] text-[15px] leading-5 font-semibold text-neutral-500">{k}</span>
                <ul>{of.map((c) => <li key={c.slug}>{link(`/components/${c.slug}/`, c.title, c.isNew)}</li>)}</ul>
              </div>
            ))}
            {groups.length ? null : <p className="px-3 py-2 text-[15px] text-neutral-400">No component has that name.</p>}
          </div>
        </div>

        <div
          ref={track}
          aria-hidden
          className="group absolute inset-y-1 -right-1.5 w-4 touch-none select-none"
          onPointerDown={(e) => {
            if (e.button) return;
            e.preventDefault();
            const h = thumb.current!.getBoundingClientRect();
            grab.current = e.clientY >= h.top && e.clientY <= h.bottom ? e.clientY - h.top : h.height / 2;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDrag(true);
            pull(e);
            place();
          }}
          onPointerMove={pull}
          onLostPointerCapture={() => { grab.current = null; setDrag(false); }}
        >
          <span ref={thumb} className="absolute top-0 left-0 block w-full">
            <span className={`absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-full transition-[width,background-color] duration-200 ${drag ? "w-[7px] bg-white" : "w-[3px] bg-white/25 group-hover:w-[7px] group-hover:bg-white/60"}`} />
            <span ref={bubble} className={`absolute top-1/2 left-full ml-1 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white text-[16px] font-bold text-black transition-[opacity,scale] duration-200 ease-snap ${drag ? "" : "scale-50 opacity-0"}`} />
          </span>
        </div>
      </div>
    </nav>
  );
}
