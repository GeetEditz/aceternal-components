"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { LivePreview } from "@/components/live-preview";
import { CATALOG, installUrl } from "@/lib/catalog";

const RUN = [
  { id: "npm", cmd: "npx shadcn@latest add" },
  { id: "pnpm", cmd: "pnpm dlx shadcn@latest add" },
  { id: "bun", cmd: "bunx --bun shadcn@latest add" },
  { id: "yarn", cmd: "yarn dlx shadcn@latest add" },
];
const NEWEST = [...CATALOG].reverse();

/* The home page's install: the name inside the command is the picker, and the code below shows its result. */
export function InstallSteps() {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [run, setRun] = useState(RUN[0]!);
  const [slug, setSlug] = useState(NEWEST[0]!.slug);
  const [look, setLook] = useState(0);
  const [text, setText] = useState<string | null>(null); // what is being typed; null when closed
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);

  const e = NEWEST.find((c) => c.slug === slug)!;
  const [head, tail] = installUrl(slug).split(new RegExp(`${slug}(?=\\.json$)`)) as [string, string];
  const example = e.examples[look] ?? e.examples[0];
  const name = e.title.replace(/\s+/g, "");
  const code = `import { ${name} } from "${e.importFrom}";\n\n${example?.code ?? `<${name} />`}`;

  const open = text !== null;
  const hits = useMemo(() => {
    const s = (text ?? "").trim().toLowerCase().replace(/\s+/g, "");
    if (!s) return NEWEST;
    const rank = (c: (typeof NEWEST)[number]) => {
      const t = c.title.toLowerCase().replace(/\s+/g, "");
      return t.startsWith(s) ? 0 : t.includes(s) || c.slug.includes(s) ? 1 : c.tags.some((g) => g.startsWith(s)) ? 2 : 3;
    };
    return NEWEST.map((c) => [rank(c), c] as const).filter((r) => r[0] < 3).sort((a, b) => a[0] - b[0]).map((r) => r[1]);
  }, [text]);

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

  return (
    <div className="mt-12">
      {/* ---------- the command ---------- */}
      <div role="group" aria-label="Package manager" className="flex gap-1">
        {RUN.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={r === run}
            onClick={() => setRun(r)}
            className={`h-11 rounded-full px-4 text-[15px] font-semibold transition-colors ${r === run ? "bg-white/15 text-white" : "text-neutral-400 hover:text-white"}`}
          >
            {r.id}
          </button>
        ))}
      </div>

      <div className="relative z-10 mt-3 flex flex-col gap-5 rounded-[22px] bg-white p-5 text-black sm:p-7 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 font-mono text-[clamp(1rem,1.45vw,1.3rem)] leading-[2.1] tracking-[-0.03em] break-words">
          <span className="text-neutral-500">{run.cmd} </span>
          <span className="inline-block max-w-full">
            <span className="text-neutral-500">{head}</span>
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
                className="h-[1.75em] cursor-pointer rounded-[9px] bg-black px-[0.55em] font-semibold text-white outline-offset-2 placeholder:text-neutral-500 focus:cursor-text focus-visible:outline-2 focus-visible:outline-black"
                style={{ width: `calc(${Math.max(slug.length, text?.length ?? 0)}ch * 0.97 + 2.5em)`, fontSize: "inherit", letterSpacing: "inherit" }}
              />
              <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute top-1/2 right-[0.6em] size-[0.65em] -translate-y-1/2 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 4l4 4 4-4" />
              </svg>
            </span>
            <span className="text-neutral-500">{tail}</span>
          </span>
        </div>
        <button type="button" onClick={copy} className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-full bg-black px-6 font-semibold text-white hover:bg-neutral-700">
          {done ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
          <span className="grid" aria-live="polite">
            <span className="invisible col-start-1 row-start-1">Copy command</span>
            <span className="col-start-1 row-start-1 text-center">{done ? "Copied" : "Copy command"}</span>
          </span>
        </button>

        {open ? (
          <div className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-[22px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]">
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
      <p className="mt-4 text-[17px] text-neutral-400">
        Click the name to install another one. It arrives as a single file, <code>{e.slug}.tsx</code>, in your components folder.
      </p>

      {/* ---------- the code and what it does ---------- */}
      <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <ul className="flex min-w-0 flex-col max-lg:order-2">
          {e.examples.map((x, n) => (
            <li key={x.id} className="border-t border-white/15 last:border-b">
              <button type="button" aria-expanded={n === look} onClick={() => setLook(n)} className="group flex w-full flex-col py-4 text-left">
                <span className={`text-[21px] font-bold tracking-[-0.03em] transition-colors ${n === look ? "text-white" : "text-neutral-400 group-hover:text-white"}`}>{x.title}</span>
                {n === look ? <span className="mt-1 text-[17px] text-neutral-400">{x.description}</span> : null}
              </button>
              {n === look ? (
                <div className="relative mb-5 rounded-[14px] bg-white/[0.08]">
                  <pre className="overflow-hidden py-4 pr-14 pl-5 font-mono text-[15px] leading-[1.7] whitespace-pre-wrap text-neutral-100 [overflow-wrap:anywhere]">
                    <code>{code}</code>
                  </pre>
                  <CopyButton text={code} label="Copy code" className="absolute! top-1 right-1 size-11!" />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        <LivePreview
          src={`${e.demo}?variant=${example?.id ?? "default"}`}
          title={e.title}
          className="aspect-[4/3] self-start rounded-[22px] bg-neutral-900 text-white ring-1 ring-white/15 max-lg:order-1 lg:sticky lg:top-28"
        />
      </div>
      <a href={`/components/${e.slug}/`} className="mt-7 inline-flex h-12 items-center rounded-full border border-white/25 px-6 font-semibold hover:bg-white/10">
        All props and examples of {e.title}
      </a>
    </div>
  );
}
