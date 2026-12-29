"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";

import { CATALOG, HOW_MANY, CATEGORIES, type Entry } from "@/lib/catalog";

const NEW = 3;
const SORTS = ["Newest", "Oldest", "A–Z"] as const;
type Sort = (typeof SORTS)[number];

const number = (e: Entry) => String(CATALOG.indexOf(e) + 1).padStart(3, "0");
const isNew = (e: Entry) => CATALOG.indexOf(e) >= CATALOG.length - NEW;

function Card({ e }: { e: Entry }) {
  return (
    <Link
      href={`/components/${e.slug}/`}
      className="group block rounded-[18px] border border-white/[0.07] bg-white/[0.025] p-2 transition-colors hover:border-white/20 hover:bg-white/[0.045]"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-[#f6f5f1] ring-1 ring-white/5">
        <iframe
          src={`${e.demo}?variant=${e.examples[0]?.id ?? "default"}`}
          title={`${e.title} preview`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 h-[200%] w-[200%] origin-top-left scale-[0.5] border-0 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[0.52]"
        />
        <span className="absolute inset-0" />
      </div>
      <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1.5">
        <span className="truncate text-sm font-semibold tracking-[-0.01em] text-white">{e.title}</span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-neutral-500">
          No. {number(e)}
          {isNew(e) ? <span className="font-sans text-[11px] font-semibold text-sky-400">New</span> : null}
          <span aria-hidden className="text-neutral-600 transition-transform group-hover:translate-x-0.5 group-hover:text-white">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

function Section({ title, blurb, items }: { title: string; blurb: string; items: Entry[] }) {
  if (!items.length) return null;
  return (
    <section data-chapter={title} className="mt-20 first:mt-0">
      <h2 className="flex items-start gap-1.5 text-[1.35rem] font-bold tracking-[-0.03em] text-white">
        {title}
        <sup className="mt-1.5 font-mono text-[10px] font-normal text-neutral-500">[{items.length}]</sup>
      </h2>
      <p className="mt-2 text-sm text-neutral-500">{blurb}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((e) => (
          <Card key={e.slug} e={e} />
        ))}
      </div>
    </section>
  );
}

export function Gallery() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("Newest");
  const [cat, setCat] = useState<string | null>(null);
  const filtering = q.trim() !== "" || cat !== null || sort !== "Newest";

  const ordered = useMemo(() => {
    const list = [...CATALOG];
    if (sort === "Newest") list.reverse();
    if (sort === "A–Z") list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [sort]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ordered.filter(
      (e) =>
        (!cat || e.category === cat) &&
        (!s || [e.title, e.summary, e.category, ...e.tags].some((t) => t.toLowerCase().includes(s))),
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
          <sup className="ml-2 align-top font-mono text-sm font-normal tracking-normal text-neutral-500">[{HOW_MANY}]</sup>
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
        />
      ) : (
        <>
          <Section title="New releases" blurb="The latest additions." items={[...CATALOG].slice(-NEW).reverse()} />
          {CATEGORIES.map((c) => (
            <Section key={c.name} title={c.name} blurb={c.blurb} items={CATALOG.filter((e) => e.category === c.name)} />
          ))}
        </>
      )}
      {filtering && !results.length ? (
        <div className="mt-6 rounded-[18px] border border-dashed border-white/10 px-6 py-16 text-center text-sm text-neutral-500">No components match.</div>
      ) : null}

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
            {[null, ...CATEGORIES.map((c) => c.name)].map((c) => (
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
