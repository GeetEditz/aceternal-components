import Link from "next/link";

import { BrowseButton } from "@/components/browse-button";
import { CodeBlock } from "@/components/code-block";
import { HeroTitle } from "@/components/hero-title";
import { GitHubIcon } from "@/components/icons";
import { InstallTabs } from "@/components/install-tabs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, installUrl, MAIN_SITE, REPO } from "@/lib/catalog";
import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";

const SECTION = "px-4 py-[clamp(90px,11vw,150px)] sm:px-10 lg:pr-[190px]";
const H2 = "mt-4 text-[clamp(2.4rem,5.6vw,5rem)] leading-[0.95] font-black tracking-[-0.055em]";

const PRINCIPLES = [
  { n: "01", title: "Self-contained", body: "One file, React only. No Tailwind, CSS files or animation libraries to add to your project." },
  { n: "02", title: "Motion with care", body: "Smoothed to the frame, and instant for visitors who prefer reduced motion." },
  { n: "03", title: "Accessible", body: "Real buttons with names, keyboard focus, and decorative layers kept out of screen readers." },
  { n: "04", title: "Yours to change", body: "The code is copied into your project, under MIT. Edit anything; props cover the common changes." },
];

export default function Home() {
  const first = CATALOG[0]!;
  const latest = CATALOG[CATALOG.length - 1]!;
  return (
    <>
      {/* The first published component runs this page's right edge. */}
      <ChapterRail fontFamily="var(--font-geist-sans)" monoFamily="var(--font-geist-mono)" />
      <SiteHeader />

      <main>
        {/* ---------- welcome ---------- */}
        <section data-chapter="Aceternal" className="flex min-h-dvh flex-col justify-center px-4 pt-32 pb-20 sm:px-10 lg:pr-[190px]">
          <div className="mx-auto w-full max-w-[1200px]">
            <p className="label animate-fade-up">Aceternal Components · free &amp; open source</p>
            <HeroTitle />
            <p className="animate-fade-up mt-8 max-w-[52ch] text-xl leading-[1.5] text-neutral-400 [animation-delay:160ms]">
              React components with motion, built for real sites and published one at a time. Copy one into your project
              with a single <code>shadcn</code> command, then make it yours.
            </p>
            <div className="animate-fade-up mt-10 flex flex-wrap items-center gap-4 [animation-delay:240ms]">
              <BrowseButton href="/components/">Browse components</BrowseButton>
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
            <h2 className={H2}>
              Published so far.
              <br />
              <span className="text-neutral-400">One at a time.</span>
            </h2>
            <p className="mt-5 max-w-[50ch] text-lg text-neutral-600">
              Each component ships with a live demo, its props and a one-line install. Here&apos;s the latest.
            </p>

            {/* Spotlight: the newest component. */}
            <article className="group/card mt-14 grid overflow-hidden rounded-[28px] border border-black/12 bg-neutral-50 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)] lg:grid-cols-[1.35fr_1fr]">
              <Link
                href={`/components/${latest.slug}/`}
                aria-label={`${latest.title}: open the docs`}
                className="relative block h-[300px] overflow-hidden bg-black sm:h-[400px] lg:h-auto lg:min-h-[440px]"
              >
                {/* A live, shrunken copy of the demo; it zooms in a touch on hover. */}
                <iframe
                  src={latest.demo}
                  title=""
                  tabIndex={-1}
                  aria-hidden
                  loading="lazy"
                  className="pointer-events-none absolute top-0 left-0 h-[200%] w-[200%] origin-top-left scale-[0.5] border-0 transition-transform duration-700 ease-snap group-hover/card:scale-[0.515]"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] font-medium text-black backdrop-blur">
                  ● Live demo
                </span>
              </Link>

              <div className="flex flex-col p-8 sm:p-10">
                <p className="flex items-center gap-3 font-mono text-xs text-neutral-500">
                  <span>No. {String(CATALOG.indexOf(latest) + 1).padStart(3, "0")}</span>
                  <span className="rounded-full bg-black px-2 py-0.5 text-[10px] font-medium tracking-[0.15em] text-white uppercase">New</span>
                  <span className="ml-auto">{latest.added}</span>
                </p>
                <h3 className="mt-5 text-[clamp(2rem,3.4vw,2.8rem)] leading-none font-black tracking-[-0.045em]">{latest.title}</h3>
                <p className="mt-4 text-lg leading-[1.5] text-neutral-600">{latest.summary}</p>
                <p className="mt-5 flex flex-wrap gap-2">
                  {latest.tags.map((t) => (
                    <span key={t} className="rounded-full border border-black/15 bg-white px-2.5 py-0.5 font-mono text-[11px] text-neutral-600">
                      {t}
                    </span>
                  ))}
                </p>
                <div className="mt-auto pt-8">
                  <InstallTabs url={installUrl(latest.slug)} />
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/components/${latest.slug}/`}
                      className="group inline-flex h-11 items-center gap-2 rounded-full bg-black px-5 text-sm font-semibold text-white hover:bg-neutral-800"
                    >
                      View docs
                      <span aria-hidden className="transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                    <a
                      href={latest.demo}
                      className="inline-flex h-11 items-center rounded-full border border-black/20 px-5 text-sm font-semibold hover:bg-black/5"
                    >
                      Full demo ↗
                    </a>
                  </div>
                </div>
              </div>
            </article>

            {/* Index: every component, numbered, plus the next slot. */}
            <div className="mt-16">
              <p className="flex items-baseline justify-between border-b-2 border-black pb-3 font-mono text-xs tracking-[0.15em] text-neutral-500 uppercase">
                <span>Index</span>
                <span>
                  {CATALOG.length} {CATALOG.length === 1 ? "component" : "components"}
                </span>
              </p>
              <ol>
                {CATALOG.map((c, i) => (
                  <li key={c.slug}>
                    <Link
                      href={`/components/${c.slug}/`}
                      className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b border-black/10 py-5 transition-[padding] duration-300 hover:pl-3 sm:grid-cols-[4rem_1fr_1fr_8rem_auto]"
                    >
                      <span className="font-mono text-sm text-neutral-400">{String(i + 1).padStart(3, "0")}</span>
                      <span className="text-xl font-extrabold tracking-[-0.03em]">{c.title}</span>
                      <span className="hidden font-mono text-xs text-neutral-500 sm:block">{c.tags.join(" · ")}</span>
                      <span className="hidden font-mono text-xs text-neutral-500 sm:block">{c.added}</span>
                      <span aria-hidden className="text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-black">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
                <li className="grid grid-cols-[3.5rem_1fr] items-center gap-4 border-b border-dashed border-black/15 py-5 text-neutral-400 sm:grid-cols-[4rem_1fr]">
                  <span className="font-mono text-sm">{String(CATALOG.length + 1).padStart(3, "0")}</span>
                  <span className="flex items-center gap-3 text-xl font-extrabold tracking-[-0.03em]">
                    In the works
                    <span aria-hidden className="flex gap-1">
                      <span className="size-1.5 animate-pulse rounded-full bg-neutral-400" />
                      <span className="size-1.5 animate-pulse rounded-full bg-neutral-400 [animation-delay:200ms]" />
                      <span className="size-1.5 animate-pulse rounded-full bg-neutral-400 [animation-delay:400ms]" />
                    </span>
                  </span>
                </li>
              </ol>
            </div>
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
                <li key={p.n} className="group relative isolate overflow-hidden bg-white p-8 sm:min-h-[230px]">
                  {/* Black fill rising from the bottom. */}
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-black transition-transform duration-500 ease-snap group-hover:scale-y-100 group-focus-visible:scale-y-100"
                  />
                  {/* Big number sliding in from the corner. */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-2 -bottom-8 translate-x-6 translate-y-6 text-[9rem] leading-none font-black tracking-[-0.06em] text-transparent opacity-0 transition-all duration-700 ease-snap [-webkit-text-stroke:1px_rgba(255,255,255,0.28)] group-hover:translate-0 group-hover:opacity-100 group-focus-visible:translate-0 group-focus-visible:opacity-100"
                  >
                    {p.n}
                  </span>
                  <p className="font-mono text-xs text-neutral-500 transition-colors duration-500 group-hover:text-neutral-400 group-focus-visible:text-neutral-400">
                    {p.n}
                  </p>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-[-0.035em] transition-[color,transform] duration-500 ease-snap group-hover:translate-x-1 group-hover:text-white group-focus-visible:text-white">
                    {p.title}
                  </h3>
                  <span
                    aria-hidden
                    className="mt-3 block h-px w-10 origin-left scale-x-0 bg-white transition-transform delay-100 duration-500 ease-snap group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  />
                  <p className="relative mt-3 max-w-[40ch] text-neutral-600 transition-colors duration-500 group-hover:text-neutral-300 group-focus-visible:text-neutral-300">
                    {p.body}
                  </p>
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
              Use them in personal and commercial work. Found a bug or want a component? Open an issue. Every component
              here comes from the{" "}
              <a href={MAIN_SITE} className="text-white underline underline-offset-4">
                Aceternal
              </a>{" "}
              project: built for it first, then made ready for yours.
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
