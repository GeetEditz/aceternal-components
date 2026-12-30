"use client";

import Link from "next/link";
import { useCallback, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import { CheckIcon, CopyIcon } from "@/components/icons";
import { LivePreview } from "@/components/live-preview";
import { ZOOM, film } from "@/lib/film";
import { installUrl } from "@/lib/site";

const RUN = [
  { id: "npm", cmd: "npx shadcn@latest add" },
  { id: "pnpm", cmd: "pnpm dlx shadcn@latest add" },
  { id: "bun", cmd: "bunx --bun shadcn@latest add" },
  { id: "yarn", cmd: "yarn dlx shadcn@latest add" },
];
/** Only what the stage shows, so that the whole catalog is not sent along. */
type Item = { slug: string; title: string; summary: string; demo: string; tags: string[]; examples: { id: string; title: string }[] };

/** The first real colour behind the corner of a demo's page. */
function paperOf(w: Window) {
  for (let el = w.document.elementFromPoint(3, 3); el; el = el.parentElement) {
    const m = w.getComputedStyle(el).backgroundColor.match(/[\d.]+/g)?.map(Number);
    if (m && m.length >= 3 && (m[3] ?? 1) > 0.9) return { paper: `rgb(${m.slice(0, 3).join(" ")})`, ink: 0.299 * m[0]! + 0.587 * m[1]! + 0.114 * m[2]! > 140 ? "#0a0a0a" : "#ffffff" };
  }
  return { paper: "#ffffff", ink: "#0a0a0a" };
}

/*
  One component on a stage as wide as the window, and the command that puts it in your project.
  The name inside the command is the picker, and the section takes the colours of whatever is on stage.
*/
export function InstallStage({ items: NEWEST }: { /** Newest first. */ items: Item[] }) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [run, setRun] = useState(RUN[0]!);
  const [slug, setSlug] = useState(NEWEST[0]!.slug);
  const [look, setLook] = useState(0);
  const [text, setText] = useState<string | null>(null); // what is being typed; null when closed
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);
  const [tone, setTone] = useState({ paper: "#ffffff", ink: "#0a0a0a" });

  const e = NEWEST.find((c) => c.slug === slug)!;
  const [head, tail] = installUrl(slug).split(new RegExp(`${slug}(?=\\.json$)`)) as [string, string];
  const example = e.examples[look] ?? e.examples[0];

  // It plays by itself until somebody points at it. With a mouse it can be used, unless its page scrolls.
  const onShow = useCallback((w: Window) => {
    const see = () => { const t = paperOf(w); setTone((o) => (o.paper === t.paper ? o : t)); };
    see();
    const eye = setInterval(see, 500); // some change colour as they go
    const frame = w.frameElement as HTMLElement | null;
    const page = w.document.documentElement;
    const over = page.scrollHeight - w.innerHeight;
    // The wheel always scrolls the page you are on, also over a demo that could scroll inside.
    const wheel = (e: WheelEvent) => {
      e.stopPropagation();
      for (let el = e.target as HTMLElement | null; el && el !== page; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(w.getComputedStyle(el).overflowY)) {
          e.preventDefault();
          window.scrollBy({ top: e.deltaY, behavior: "instant" });
          return;
        }
      }
    };
    if (frame && matchMedia("(pointer: fine)").matches && over < w.innerHeight * 0.3) {
      if (over > 0) { w.scrollTo({ top: over / 2, behavior: "instant" }); page.style.overflow = "hidden"; }
      frame.style.pointerEvents = "auto";
      w.addEventListener("wheel", wheel, { capture: true, passive: false });
    }
    const stop = matchMedia("(prefers-reduced-motion: reduce)").matches ? () => {} : film(slug, w.document);
    const hand = (e: Event) => { if (e.isTrusted) stop(); }; // some films move a pointer of their own
    w.addEventListener("pointermove", hand);
    return () => { stop(); clearInterval(eye); w.removeEventListener("pointermove", hand); w.removeEventListener("wheel", wheel, { capture: true }); };
  }, [slug]);

  const open = text !== null;
  const hits = useMemo(() => {
    const s = (text ?? "").trim().toLowerCase().replace(/\s+/g, "");
    if (!s) return NEWEST;
    const rank = (c: Item) => {
      const t = c.title.toLowerCase().replace(/\s+/g, "");
      return t.startsWith(s) ? 0 : t.includes(s) || c.slug.includes(s) ? 1 : c.tags.some((g) => g.startsWith(s)) ? 2 : 3;
    };
    return NEWEST.map((c) => [rank(c), c] as const).filter((r) => r[0] < 3).sort((a, b) => a[0] - b[0]).map((r) => r[1]);
  }, [text, NEWEST]);

  const pick = (s: string) => {
    setSlug(s);
    setLook(0);
    setText(null);
    field.current?.blur();
  };
  const go = (n: number) => {
    const next = Math.max(0, Math.min(hits.length - 1, n));
    setAt(next);
    document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  const keys = (k: KeyboardEvent) => {
    if (k.key === "ArrowDown" || k.key === "ArrowUp") {
      k.preventDefault();
      if (!open) setText("");
      else go(at + (k.key === "ArrowDown" ? 1 : -1));
    } else if (k.key === "Enter" && open && hits[at]) {
      k.preventDefault();
      pick(hits[at].slug);
    } else if (k.key === "Escape" && open) setText(null);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(`${run.cmd} ${installUrl(slug)}`);
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };

  const quiet = "text-(--ink)/65 hover:text-(--ink)";
  return (
    <section id="install" className="relative -scroll-mt-24 flex min-h-dvh flex-col bg-(--paper) text-(--ink) transition-colors duration-500" style={{ "--paper": tone.paper, "--ink": tone.ink } as CSSProperties}>
      <h2 className="px-5 pt-24 text-[clamp(2.1rem,4vw,3.75rem)] leading-[0.98] font-black tracking-[-0.055em] sm:px-8 sm:pt-28">
        One command. <span className="inline-block">Then it&apos;s your code.</span>
      </h2>

      <LivePreview src={`${e.demo}?variant=${example?.id ?? "default"}`} title={e.title} zoom={ZOOM[slug] ? ZOOM[slug] * 1.12 : 0.86} onShow={onShow} className="min-h-[380px] flex-1 [mask-image:linear-gradient(transparent,#000_9%,#000_91%,transparent)] [&_iframe]:bg-transparent! lg:min-h-[520px]" />

      <div className="px-3 pb-3 sm:px-8 sm:pb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-8">
          <div role="group" aria-label="Look" className="no-scrollbar flex max-w-full gap-1 overflow-x-auto p-1">
            {e.examples.map((x, n) => (
              <button key={x.id} type="button" aria-pressed={n === look} onClick={() => setLook(n)} className={`h-11 shrink-0 rounded-full px-4 text-[16px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors ${n === look ? "bg-(--ink)/12" : quiet}`}>{x.title}</button>
            ))}
          </div>
          <Link href={`/components/${e.slug}/`} className="inline-flex h-11 items-center px-4 text-[16px] font-semibold underline-offset-4 hover:underline sm:px-1">All about {e.title}</Link>
        </div>

        <div className="relative z-10 flex flex-col gap-5 rounded-[24px] bg-(--ink) p-5 text-(--paper) transition-colors duration-500 sm:p-6 sm:pl-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 font-mono text-[clamp(1rem,1.4vw,1.35rem)] leading-[2.1] tracking-[-0.03em] break-words text-(--paper)/65">
            <span>{run.cmd} </span>
            <span className="inline-block max-w-full">
              <span>{head}</span>
            <span className="relative inline-block">
              <input
                ref={field}
                role="combobox"
                aria-label="Component to install"
                aria-expanded={open}
                aria-controls={`${id}-list`}
                aria-activedescendant={open && hits[at] ? `${id}-${at}` : undefined}
                autoComplete="off"
                spellCheck={false}
                value={text ?? slug}
                placeholder={slug}
                onFocus={() => (setText(""), setAt(0))}
                onBlur={() => setText(null)}
                onChange={(c) => (setText(c.target.value), setAt(0))}
                onKeyDown={keys}
                className="h-[1.75em] cursor-pointer rounded-[9px] bg-(--paper) px-[0.55em] font-semibold text-(--ink) outline-offset-2 placeholder:text-(--ink)/50 focus:cursor-text focus-visible:outline-2 focus-visible:outline-(--paper)"
                style={{ width: `calc(${Math.max(slug.length, text?.length ?? 0)}ch * 0.97 + 2.5em)`, fontSize: "inherit", letterSpacing: "inherit" }}
              />
              <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute top-1/2 right-[0.6em] size-[0.65em] -translate-y-1/2 text-(--ink)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 4l4 4 4-4" />
              </svg>
            </span>
              <span>{tail}</span>
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div role="group" aria-label="Package manager" className="flex">
              {RUN.map((r) => (
                <button key={r.id} type="button" aria-pressed={r === run} onClick={() => setRun(r)} className={`h-11 rounded-full px-3 text-[15px] font-semibold transition-colors ${r === run ? "text-(--paper)" : "text-(--paper)/55 hover:text-(--paper)"}`}>{r.id}</button>
              ))}
            </div>
            <button type="button" onClick={copy} className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-(--paper) px-6 font-semibold text-(--ink) transition-opacity hover:opacity-85 max-sm:w-full">
              {done ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
              <span className="grid" aria-live="polite">
                <span className="invisible col-start-1 row-start-1">Copy command</span>
                <span className="col-start-1 row-start-1 text-center">{done ? "Copied" : "Copy command"}</span>
              </span>
            </button>
          </div>
        {open ? (
          <div className="absolute inset-x-0 bottom-full mb-2 overflow-hidden rounded-[22px] bg-white text-black shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] ring-1 ring-black/10">
            <ul id={`${id}-list`} role="listbox" aria-label="Components" className="no-scrollbar grid max-h-[340px] overflow-y-auto overscroll-contain p-3 sm:grid-cols-2 xl:grid-cols-3">
              {hits.map((c, n) => (
                <li
                  key={c.slug}
                  id={`${id}-${n}`}
                  role="option"
                  aria-selected={n === at}
                  onPointerMove={() => n !== at && setAt(n)}
                  onPointerDown={(p) => p.preventDefault()}
                  onClick={() => pick(c.slug)}
                  className={`cursor-pointer rounded-[12px] px-4 py-2.5 ${n === at ? "bg-black text-white" : ""}`}
                >
                  <span className="block text-[17px] font-bold tracking-[-0.02em]">{c.title}</span>
                  <span className={`block truncate text-[15px] ${n === at ? "text-neutral-300" : "text-neutral-500"}`}>{c.summary}</span>
                </li>
              ))}
            </ul>
            {!hits.length ? <p className="px-7 pb-7 text-neutral-600">No component has that name.</p> : null}
          </div>
        ) : null}
        </div>
      </div>
    </section>
  );
}
