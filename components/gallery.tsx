"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { LivePreview } from "@/components/live-preview";
import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";

type Item = { slug: string; title: string; category: string; no: number; isNew: boolean; demo: string; words: string };
type Category = { name: string; blurb: string };

const SORTS = ["Newest", "Oldest", "A–Z"] as const;
type Sort = (typeof SORTS)[number];
const REST = 160; // ms the page and the pointer are still before a card starts

/* A still picture. The component itself runs on top only while its card is the live one. */
const Card = memo(function Card({ e, id, live, point }: { e: Item; id: string; live: boolean; point: (id: string | null) => void }) {
  const router = useRouter();
  // Fetched once somebody stops here, not for every card that passes under the pointer.
  useEffect(() => { if (live) router.prefetch(`/components/${e.slug}/`); }, [live, router, e.slug]);
  return (
    <Link
      href={`/components/${e.slug}/`}
      prefetch={false}
      data-card={id}
      onPointerEnter={(p) => { if (p.pointerType === "mouse") point(id) }}
      onPointerLeave={(p) => p.pointerType === "mouse" && point(null)}
      onFocus={(f) => f.currentTarget.matches(":focus-visible") && point(id)}
      onBlur={() => point(null)}
      className="group block rounded-[18px] border border-white/[0.07] bg-white/[0.025] p-2 transition-colors hover:border-white/20 hover:bg-white/[0.045]"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-neutral-900 ring-1 ring-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/previews/${e.slug}.webp`} alt="" width={720} height={450} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        {live ? <LivePreview src={e.demo} title={e.title} zoom={0.5} className="absolute! inset-0"><></></LivePreview> : null}
      </div>
      <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1.5">
        <span className="truncate text-sm font-semibold tracking-[-0.01em] text-white">{e.title}</span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-neutral-500">
          No. {String(e.no).padStart(3, "0")}
          {e.isNew ? <span className="font-sans text-[11px] font-semibold text-sky-400">New</span> : null}
          <span aria-hidden className="text-neutral-600 transition-transform group-hover:translate-x-0.5 group-hover:text-white">
            →
          </span>
        </span>
      </div>
    </Link>
  );
});

/** One card plays at a time: the one pointed at or, on a touch screen, the one nearest the middle. */
function useLive() {
  const [live, setLive] = useState<string | null>(null);
  const want = useRef<string | null>(null);
  const wait = useRef(0);
  const shield = useRef<HTMLDivElement>(null);
  const settle = useCallback(() => {
    clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setLive(want.current), REST);
  }, []);
  const point = useCallback((id: string | null) => {
    want.current = id;
    setLive((l) => (l === id ? l : null));
    settle();
  }, [settle]);

  useEffect(() => {
    const touch = matchMedia("(hover: none)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const middle = () => {
      let best: string | null = null, near = innerHeight * 0.35;
      for (const c of document.querySelectorAll<HTMLElement>("[data-card]")) {
        const r = c.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
        if (d < near) { near = d; best = c.dataset.card!; }
      }
      want.current = best;
      setLive(best);
    };
    // While the page moves, a clear sheet keeps the cards going past under the pointer from lighting up one after another.
    let rest = 0;
    const scroll = () => {
      if (!rest && shield.current) shield.current.style.pointerEvents = "auto";
      clearTimeout(rest);
      rest = window.setTimeout(() => { rest = 0; if (shield.current) shield.current.style.pointerEvents = "none"; }, 90);
      clearTimeout(wait.current);
      wait.current = window.setTimeout(touch ? middle : () => setLive(want.current), REST * (touch ? 2 : 1));
    };
    addEventListener("scroll", scroll, { passive: true });
    if (touch) wait.current = window.setTimeout(middle, 600);
    return () => { removeEventListener("scroll", scroll); clearTimeout(wait.current); clearTimeout(rest); };
  }, []);
  return [live, point, shield] as const;
}

type Playing = { live: string | null; point: (id: string | null) => void };
function Section({ title, blurb, items, live, point }: { title: string; blurb: string; items: Item[] } & Playing) {
  if (!items.length) return null;
  return (
    <section data-chapter={title} className="mt-20 first:mt-0">
      <h2 className="flex items-start gap-1.5 text-[1.35rem] font-bold tracking-[-0.03em] text-white">
        {title}
        <sup className="mt-1.5 font-mono text-[10px] font-normal text-neutral-500">[{items.length}]</sup>
      </h2>
      <p className="mt-2 text-sm text-neutral-500">{blurb}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((e) => {
          const id = `${title}/${e.slug}`;
          return <Card key={e.slug} e={e} id={id} live={live === id} point={point} />;
        })}
      </div>
    </section>
  );
}

export function Gallery({ items: all, categories, total }: { /** Oldest first. */ items: Item[]; categories: Category[]; total: string }) {
  const [live, point, shield] = useLive();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("Newest");
  const [cat, setCat] = useState<string | null>(null);
  const filtering = q.trim() !== "" || cat !== null || sort !== "Newest";

  const ordered = useMemo(() => {
    const list = [...all];
    if (sort === "Newest") list.reverse();
    if (sort === "A–Z") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [sort, all]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ordered.filter(
      (e) =>
        (!cat || e.category === cat) &&
        (!s || e.words.includes(s)),
    );
  }, [ordered, q, cat]);

  return (
    <main className="mx-auto max-w-[1120px] px-4 pt-36 pb-48 sm:px-8">
      {/* Our signature rail; it re-reads the sections when the filters change them. */}
      <ChapterRail key={filtering ? `f:${results.map((e) => e.slug).join()}` : "all"} fontFamily="var(--font-geist-sans)" monoFamily="var(--font-geist-mono)" />
      <header className="mb-16">
        <p className="font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">Library</p>
        <h1 className="mt-4 text-[clamp(2.6rem,6vw,4.4rem)] leading-[0.92] font-black tracking-[-0.055em] text-white">
          Components
          <sup className="ml-2 align-top font-mono text-sm font-normal tracking-normal text-neutral-500">[{total}]</sup>
        </h1>
        <p className="mt-5 max-w-[52ch] text-neutral-400">
          Every component, live. All free and open source: open one for its docs, examples and the command to install it.
        </p>
      </header>

      {filtering ? (
        <Section
          title={results.length ? "Results" : "Nothing found"}
          blurb={results.length ? `${cat ?? "All components"}${q.trim() ? `, matching "${q.trim()}"` : ""} · ${sort}` : "Try another word, or clear the filters."}
          items={results}
          live={live}
          point={point}
        />
      ) : (
        <>
          <Section title="New releases" blurb="The latest additions." items={all.filter((e) => e.isNew).reverse()} live={live} point={point} />
          {categories.map((c) => (
            <Section key={c.name} title={c.name} blurb={c.blurb} items={all.filter((e) => e.category === c.name)} live={live} point={point} />
          ))}
        </>
      )}
      {filtering && !results.length ? (
        <div className="mt-6 rounded-[18px] border border-dashed border-white/10 px-6 py-16 text-center text-sm text-neutral-500">No components match.</div>
      ) : null}

      <div ref={shield} aria-hidden className="pointer-events-none fixed inset-0 z-20" />

      {/* Floating search, sort and filter bar. */}
      <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
        <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950/80 p-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl [scrollbar-width:none]">
          <label className="flex h-9 items-center gap-2 rounded-xl bg-white/[0.06] px-3 text-neutral-400 focus-within:bg-white/10">
            <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              aria-label="Search components"
              className="w-28 bg-transparent text-[13px] text-white outline-none placeholder:text-neutral-500 sm:w-40"
            />
          </label>
          <button
            type="button"
            onClick={() => setSort(SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length]!)}
            className="flex h-9 shrink-0 items-center gap-2 rounded-xl bg-white/[0.06] px-3 text-[13px] text-neutral-300 hover:bg-white/10 hover:text-white"
            aria-label={`Sort: ${sort}. Change sort`}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
            </svg>
            {sort}
          </button>
          <div className="flex h-9 shrink-0 items-center gap-0.5 rounded-xl bg-white/[0.06] p-1" role="group" aria-label="Filter by category">
            {[null, ...categories.map((c) => c.name)].map((c) => (
              <button
                key={c ?? "all"}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={`h-7 rounded-lg px-2.5 text-[12.5px] whitespace-nowrap transition-colors ${cat === c ? "bg-white text-black" : "text-neutral-400 hover:text-white"}`}
              >
                {c ? c.split(" ")[0] : "All"}
              </button>
            ))}
          </div>
          {filtering ? (
            <button
              type="button"
              onClick={() => (setQ(""), setCat(null), setSort("Newest"))}
              className="flex h-9 shrink-0 items-center rounded-xl px-3 text-[12.5px] text-neutral-500 hover:text-white"
            >
              ✕ Clear
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}
