"use client";

import { useState } from "react";

import { CodeBlock } from "@/components/code-block";
import { InstallTabs } from "@/components/install-tabs";
import { CATALOG, installUrl } from "@/lib/catalog";

/* The home page's install steps, for whichever component you pick. */
export function InstallSteps() {
  const [slug, setSlug] = useState(CATALOG[CATALOG.length - 1]!.slug);
  const e = CATALOG.find((c) => c.slug === slug) ?? CATALOG[0]!;
  const name = e.title.replace(/\s+/g, "");
  const use = `import { ${name} } from "${e.importFrom}";\n\n${e.examples[0]?.code ?? `<${name} />`}`;
  const tweak = e.examples[1]?.code ?? e.usage;

  return (
    <>
      <div className="mt-12">
        <p className="font-mono text-xs tracking-[0.15em] text-neutral-500 uppercase">Pick a component</p>
        <div role="radiogroup" aria-label="Component" className="mt-4 flex flex-wrap gap-2">
          {CATALOG.map((c) => (
            <button
              key={c.slug}
              type="button"
              role="radio"
              aria-checked={c.slug === slug}
              onClick={() => setSlug(c.slug)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                c.slug === slug ? "border-white bg-white font-semibold text-black" : "border-white/15 text-neutral-400 hover:border-white/40 hover:text-white"
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>
      <ol key={slug} className="animate-fade-up mt-10 grid gap-10 lg:grid-cols-3">
        <li className="min-w-0">
          <p className="font-mono text-sm text-neutral-500">01 · Add it</p>
          <p className="mt-2 text-neutral-300">
            The <code>shadcn</code> CLI copies <code>{e.slug}.tsx</code> into your project, where your <code>components.json</code> says.
          </p>
          <div className="mt-5">
            <InstallTabs url={installUrl(e.slug)} />
          </div>
        </li>
        <li className="min-w-0">
          <p className="font-mono text-sm text-neutral-500">02 · Use it</p>
          <p className="mt-2 text-neutral-300">Import it like any of your own components.</p>
          <div className="mt-5">
            <CodeBlock filename="page.tsx" code={use} />
          </div>
        </li>
        <li className="min-w-0">
          <p className="font-mono text-sm text-neutral-500">03 · Make it yours</p>
          <p className="mt-2 text-neutral-300">Props cover colours, sizes and timing. Past that, edit the file: it&apos;s yours.</p>
          <div className="mt-5">
            <CodeBlock filename="page.tsx" code={tweak} />
          </div>
        </li>
      </ol>
      <div key={`${slug}-more`} className="animate-fade-up mt-12 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[56ch] text-neutral-400">
          Every prop, live example and accessibility note for <span className="text-white">{e.title}</span> is on its page.
        </p>
        <a
          href={`/components/${e.slug}/`}
          className="group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 text-sm font-semibold text-black hover:bg-neutral-200 sm:self-auto"
        >
          Open {e.title} docs
          <span aria-hidden className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </a>
      </div>
    </>
  );
}
