import type { Metadata } from "next";
import Link from "next/link";

import { CodeBlock } from "@/components/code-block";
import { Toc } from "@/components/toc";
import { CATALOG, REPO } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Introduction",
  description: "What Aceternal Components are, how to set up your project once, and how to install any component.",
  alternates: { canonical: "/components/introduction/" },
};

const TOC = [
  { id: "what", label: "What this is" },
  { id: "shadcn", label: "About shadcn" },
  { id: "setup", label: "One-time setup" },
  { id: "install", label: "Installing a component" },
  { id: "all", label: "All components" },
  { id: "license", label: "License" },
];

const H2 = "scroll-mt-28 text-[1.7rem] leading-none font-black tracking-[-0.04em]";

export default function Introduction() {
  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_200px]">
      <article className="min-w-0 max-w-[760px]">
        <p className="label">Getting started</p>
        <h1 className="mt-3 text-[clamp(2.6rem,5vw,4rem)] leading-[0.95] font-black tracking-[-0.05em]">Introduction</h1>
        <p className="mt-5 text-xl leading-[1.55] text-neutral-400">
          Aceternal Components are React components with motion. They aren&apos;t a package you depend on: the{" "}
          <code>shadcn</code> CLI copies each one into your project, and from then on it&apos;s your code.
        </p>

        <section id="what" className="mt-14">
          <h2 className={H2}>What this is</h2>
          <ul className="mt-5 space-y-3 text-neutral-300">
            <li><b className="text-white">One file per component.</b> React only: no Tailwind, CSS file or animation library required.</li>
            <li><b className="text-white">Built for real sites.</b> Each one comes from the Aceternal project, then gets props for the common changes.</li>
            <li><b className="text-white">Careful motion.</b> Smooth at 60fps, and instant for visitors who prefer reduced motion.</li>
          </ul>
        </section>

        <section id="shadcn" className="mt-14">
          <h2 className={H2}>About shadcn</h2>
          <p className="mt-4 text-neutral-400">
            Installing uses the{" "}
            <a href="https://ui.shadcn.com/docs/cli" className="text-white underline underline-offset-4">
              shadcn CLI
            </a>
            , the open-source tool from{" "}
            <a href="https://ui.shadcn.com" className="text-white underline underline-offset-4">
              shadcn/ui
            </a>
            . This site is a{" "}
            <a href="https://ui.shadcn.com/docs/registry" className="text-white underline underline-offset-4">
              shadcn registry
            </a>
            : it publishes each component in the format the CLI reads, so <code>shadcn add</code> can fetch it and copy it
            into your project.
          </p>
          <ul className="mt-5 space-y-3 text-neutral-300">
            <li>
              <b className="text-white">You don&apos;t need shadcn/ui&apos;s components.</b> Only the CLI is used, and our
              components don&apos;t import anything from shadcn/ui.
            </li>
            <li>
              <b className="text-white">Tailwind isn&apos;t required either.</b> The CLI asks about it during{" "}
              <code>init</code>, but these components style themselves.
            </li>
            <li>
              <b className="text-white">Not affiliated.</b> Aceternal Components is an independent project and isn&apos;t
              made or endorsed by shadcn.
            </li>
          </ul>
        </section>

        <section id="setup" className="mt-14">
          <h2 className={H2}>One-time setup</h2>
          <p className="mt-4 text-neutral-400">
            You need a React project (Next.js or Vite) with a <code>components.json</code>, which tells the CLI where
            components go. If you&apos;ve used shadcn/ui before, you already have one. If not, run this once in your project:
          </p>
          <div className="mt-5">
            <CodeBlock code="npx shadcn@latest init" filename="terminal" />
          </div>
        </section>

        <section id="install" className="mt-14">
          <h2 className={H2}>Installing a component</h2>
          <p className="mt-4 text-neutral-400">
            Every component page has its own command. It downloads the component from this site and writes it to your{" "}
            <code>components</code> folder:
          </p>
          <div className="mt-5">
            <CodeBlock code="npx shadcn@latest add https://components.aceternal.in/r/<name>.json" filename="terminal" />
          </div>
          <p className="mt-4 text-neutral-400">
            Prefer not to use the CLI? Each page also has the full source to copy by hand.
          </p>
        </section>

        <section id="all" className="mt-14">
          <h2 className={H2}>All components</h2>
          <ul className="mt-5 divide-y divide-white/10 rounded-xl border border-white/12">
            {CATALOG.map((c) => (
              <li key={c.slug}>
                <Link href={`/components/${c.slug}/`} className="group flex items-center justify-between gap-6 px-5 py-4 hover:bg-white/[0.03]">
                  <span>
                    <span className="font-bold">{c.title}</span>
                    <span className="mt-1 block text-sm text-neutral-500">{c.summary}</span>
                  </span>
                  <span aria-hidden className="text-neutral-500 transition-transform group-hover:translate-x-1 group-hover:text-white">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="license" className="mt-14">
          <h2 className={H2}>License</h2>
          <p className="mt-4 text-neutral-400">
            Free under the{" "}
            <a href={`${REPO}/blob/main/LICENSE`} className="text-white underline underline-offset-4">
              MIT licence
            </a>
            , for personal and commercial work. Credit is welcome, never required.
          </p>
        </section>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-28">
          <Toc items={TOC} />
        </div>
      </aside>
    </div>
  );
}
