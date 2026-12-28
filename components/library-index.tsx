"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import { LivePreview } from "@/components/live-preview";

export type IndexItem = { slug: string; title: string; summary: string; category: string; demo: string; words: string };

const FEW = 36;

/* The whole library as one wall of names, newest first. Whichever you point at runs in the window beside it. */
export function LibraryIndex({ items, categories }: { items: IndexItem[]; categories: string[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [slug, setSlug] = useState(items[0]!.slug);
  const find = useDeferredValue(q.trim().toLowerCase());

  const shown = useMemo(
    () => items.filter((i) => (!cat || i.category === cat) && (!find || i.words.includes(find))),
    [items, cat, find],
  );
  const on = shown.find((i) => i.slug === slug) ?? shown[0] ?? items.find((i) => i.slug === slug)!;
  const count = (c: string | null) => (c ? items.filter((i) => i.category === c).length : items.length);

  return (
    <div className="mt-12">
        <div role="group" aria-label="Kind of component" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-1 sm:flex-wrap sm:px-0">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors ${
                cat === c ? "bg-black text-white" : "text-neutral-600 hover:bg-black/[0.06] hover:text-black"
              }`}
            >
              {c ?? "All"}
              <span className={`text-[13px] font-normal tabular-nums ${cat === c ? "text-neutral-400" : "text-neutral-500"}`}>{count(c)}</span>
            </button>
          ))}
        </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        {/* The window. It stays in view while the names scroll past. */}
        <div className="lg:order-2">
          <div className="lg:sticky lg:top-28">
            <Link href={`/components/${on.slug}/`} className="group block rounded-[22px]" aria-label={`Open ${on.title}`}>
              <LivePreview src={on.demo} title={on.title} className="aspect-[4/3] rounded-[22px] bg-neutral-100 text-black ring-1 ring-black/10" />
              <span className="mt-5 flex items-start justify-between gap-6">
                <span className="min-w-0">
                  <span className="block text-2xl font-extrabold tracking-[-0.035em]">{on.title}</span>
                  <span className="mt-1.5 block min-h-[3em] max-w-[44ch] text-[17px] leading-normal text-neutral-600">{on.summary}</span>
                </span>
                <span className="inline-flex h-11 shrink-0 items-center rounded-full bg-black px-5 text-[15px] font-semibold text-white transition-colors group-hover:bg-neutral-700">
                  Open
                </span>
              </span>
            </Link>
          </div>
        </div>

        <div className="lg:order-1">
          <label className="flex h-12 shrink-0 items-center gap-3 rounded-full bg-black/[0.06] px-5 focus-within:outline-2 focus-within:outline-black mb-6">
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or use"
            aria-label="Search components"
            className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-neutral-500 [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
          <ul className="-mx-2.5 flex flex-wrap content-start gap-y-0.5" onFocus={() => setAll(true)}>
            {shown.map((i, n) => (
              <li key={i.slug} className={!all && !find && !cat && n >= FEW ? "max-lg:hidden" : ""}>
                <Link
                  href={`/components/${i.slug}/`}
                  prefetch={false}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setSlug(i.slug)}
                  onFocus={() => setSlug(i.slug)}
                  className={`flex h-11 items-center rounded-[10px] px-2.5 text-[19px] font-bold tracking-[-0.03em] whitespace-nowrap lg:h-[34px] ${
                    i === on ? "bg-black text-white" : "text-black"
                  }`}
                >
                  {i.title}
                </Link>
              </li>
            ))}
          </ul>
          {!shown.length ? (
            <p className="text-lg text-neutral-600">
              Nothing called “{q.trim()}”{cat ? ` in ${cat}` : ""}.{" "}
              <button type="button" onClick={() => (setQ(""), setCat(null))} className="font-semibold text-black underline underline-offset-4">
                Show all {items.length}
              </button>
            </p>
          ) : null}
          {!all && !find && !cat && shown.length > FEW ? (
            <button type="button" onClick={() => setAll(true)} className="mt-6 h-12 w-full rounded-full bg-black font-semibold text-white lg:hidden">
              Show all {items.length}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
