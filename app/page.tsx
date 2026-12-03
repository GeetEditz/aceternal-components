import Link from "next/link";

import { CodeBlock } from "@/components/code-block";
import { GitHubIcon } from "@/components/icons";
import { InstallTabs } from "@/components/install-tabs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, installUrl, MAIN_SITE, REPO } from "@/lib/catalog";
import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";

const SECTION = "px-4 py-[clamp(90px,11vw,150px)] sm:px-10 lg:pr-[150px]";
const H2 = "mt-4 text-[clamp(2.4rem,5.6vw,5rem)] leading-[0.95] font-black tracking-[-0.055em]";

const PRINCIPLES = [
  { n: "01", title: "Self-contained", body: "One file, React only. No Tailwind, CSS files or animation libraries to add to your project." },
  { n: "02", title: "Motion with care", body: "Smoothed to the frame, and instant for visitors who prefer reduced motion." },
  { n: "03", title: "Accessible", body: "Real buttons with names, keyboard focus, and decorative layers kept out of screen readers." },
  { n: "04", title: "Yours to change", body: "The code is copied into your project, under MIT. Edit anything; props cover the common changes." },
];

export default function Home() {
  const first = CATALOG[0]!;
  return (
    <>
      {/* The first published component runs this page's right edge. */}
      <ChapterRail fontFamily="var(--font-geist-sans)" monoFamily="var(--font-geist-mono)" />
      <SiteHeader />

      <main>
        {/* ---------- welcome ---------- */}
        <section data-chapter="Welcome" className="flex min-h-dvh flex-col justify-center px-4 pt-32 pb-20 sm:px-10 lg:pr-[150px]">
          <div className="mx-auto w-full max-w-[1200px]">
            <p className="label animate-fade-up">Aceternal Components · free &amp; open source</p>
            <h1 className="animate-fade-up mt-6 text-[clamp(3rem,9vw,8.5rem)] leading-[0.9] font-black tracking-[-0.055em] [animation-delay:80ms]">
              Components
              <br />
              <span className="text-neutral-600">that move.</span>
            </h1>
            <p className="animate-fade-up mt-8 max-w-[52ch] text-xl leading-[1.5] text-neutral-400 [animation-delay:160ms]">
              React components with motion, built for real sites and published one at a time. Copy one into your project
              with a single <code>shadcn</code> command, then make it yours.
            </p>
            <div className="animate-fade-up mt-10 flex flex-wrap items-center gap-4 [animation-delay:240ms]">
              <Link href="#library" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-black hover:bg-neutral-300">
                Browse components
              </Link>
              <a href={REPO} className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/25 px-6 font-semibold hover:bg-white/10">
                <GitHubIcon className="size-5" />
                Star on GitHub
              </a>
            </div>
            <p className="animate-fade-up mt-16 hidden font-mono text-xs text-neutral-500 [animation-delay:320ms] lg:block">
              ↘ Scroll, and watch the right edge. That&apos;s {first.title}, our first component.
            </p>
          </div>
        </section>

        {/* ---------- library ---------- */}
        <section id="library" data-chapter="Library" className={`${SECTION} bg-white text-black`}>
          <div className="mx-auto max-w-[1200px]">
            <p className="label">The library</p>
            <h2 className={H2}>Published so far.</h2>
            <p className="mt-4 font-mono text-sm text-neutral-500">
              {CATALOG.length} {CATALOG.length === 1 ? "component" : "components"} · more on the way
            </p>

            <ul className="mt-12 grid gap-6 md:grid-cols-2">
              {CATALOG.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/components/${c.slug}/`}
                    className="group block overflow-hidden rounded-2xl border border-black/15 bg-white transition-[border-color,box-shadow] hover:border-black/40 hover:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.35)]"
                  >
                    {/* A live, shrunken copy of the demo. */}
                    <div aria-hidden className="relative h-[260px] overflow-hidden border-b border-black/10 bg-black">
                      <iframe
                        src={c.demo}
                        title=""
                        tabIndex={-1}
                        loading="lazy"
                        className="pointer-events-none absolute top-0 left-0 h-[800px] w-[1280px] origin-top-left scale-[0.45] border-0"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-2xl font-extrabold tracking-[-0.035em]">{c.title}</h3>
                        <span className="font-mono text-xs text-neutral-500 transition-transform group-hover:translate-x-1">→</span>
                      </div>
                      <p className="mt-2 text-neutral-600">{c.summary}</p>
                      <p className="mt-4 flex flex-wrap gap-2">
                        {c.tags.map((t) => (
                          <span key={t} className="rounded-full border border-black/15 px-2.5 py-0.5 font-mono text-[11px] text-neutral-600">
                            {t}
                          </span>
                        ))}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
              <li className="grid min-h-[200px] place-items-center rounded-2xl border border-dashed border-black/20 p-6 text-center">
                <div>
                  <p className="text-xl font-extrabold tracking-[-0.03em]">Next one in the works.</p>
                  <p className="mt-2 text-neutral-500">Components land here one at a time.</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* ---------- install ---------- */}
        <section id="install" data-chapter="Install" className={SECTION}>
          <div className="mx-auto max-w-[1200px]">
            <p className="label">Install</p>
            <h2 className={H2}>
              One command.
              <br />
              <span className="text-neutral-600">Then it&apos;s your code.</span>
            </h2>
            <ol className="mt-14 grid gap-10 lg:grid-cols-3">
              <li className="min-w-0">
                <p className="font-mono text-sm text-neutral-500">01 · Add it</p>
                <p className="mt-2 text-neutral-300">
                  The <code>shadcn</code> CLI copies the file into your project, where your <code>components.json</code> says.
                </p>
                <div className="mt-5">
                  <InstallTabs url={installUrl(first.slug)} />
                </div>
              </li>
              <li className="min-w-0">
                <p className="font-mono text-sm text-neutral-500">02 · Use it</p>
                <p className="mt-2 text-neutral-300">Import it like any of your own components.</p>
                <div className="mt-5">
                  <CodeBlock
                    filename="page.tsx"
                    code={`import { ChapterRail } from "${first.importFrom}";\n\n<ChapterRail />\n<section data-chapter="Intro">…</section>`}
                  />
                </div>
              </li>
              <li className="min-w-0">
                <p className="font-mono text-sm text-neutral-500">03 · Make it yours</p>
                <p className="mt-2 text-neutral-300">Props cover colours, sizes and timing. Past that, edit the file: it&apos;s yours.</p>
                <div className="mt-5">
                  <CodeBlock filename="page.tsx" code={`<ChapterRail\n  color="#000"\n  blend="normal"\n  sizeLarge={40}\n/>`} />
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* ---------- principles ---------- */}
        <section id="principles" data-chapter="Principles" className={`${SECTION} bg-white text-black`}>
          <div className="mx-auto max-w-[1200px]">
            <p className="label">How they&apos;re built</p>
            <h2 className={H2}>Four rules, every component.</h2>
            <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-black/15 bg-black/15 sm:grid-cols-2">
              {PRINCIPLES.map((p) => (
                <li key={p.n} className="bg-white p-8">
                  <p className="font-mono text-xs text-neutral-500">{p.n}</p>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-[-0.035em]">{p.title}</h3>
                  <p className="mt-2 text-neutral-600">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- open source ---------- */}
        <section id="open-source" data-chapter="Open source" className={`${SECTION} min-h-[80vh]`}>
          <div className="mx-auto max-w-[1200px]">
            <p className="label">Open source</p>
            <h2 className={H2}>
              Free, MIT,
              <br />
              <span className="text-neutral-600">and built in the open.</span>
            </h2>
            <p className="mt-8 max-w-[56ch] text-xl leading-[1.5] text-neutral-400">
              Use them in personal and commercial work. Found a bug or want a component? Open an issue. These come out of
              building{" "}
              <a href={MAIN_SITE} className="text-white underline underline-offset-4">
                Aceternal
              </a>
              , a team of AI agents you watch work in a 3D office.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href={REPO} className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 font-semibold text-black hover:bg-neutral-300">
                <GitHubIcon className="size-5" />
                Star on GitHub
              </a>
              <a href={`${REPO}/issues/new`} className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 font-semibold hover:bg-white/10">
                Request a component
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
