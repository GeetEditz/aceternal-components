import { BrowseButton } from "@/components/browse-button";
import { HeroTitle } from "@/components/hero-title";
import { GitHubIcon } from "@/components/icons";
import { InstallSteps } from "@/components/install-steps";
import { LibraryIndex } from "@/components/library-index";
import { LiveWall } from "@/components/live-wall";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, CATEGORIES, MAIN_SITE, REPO } from "@/lib/catalog";
import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";

const SECTION = "px-4 py-[clamp(90px,11vw,150px)] sm:px-10 lg:pr-[190px]";
const H2 = "mt-4 text-[clamp(2.4rem,5.6vw,5rem)] leading-[0.95] font-black tracking-[-0.055em]";

const INDEX = [...CATALOG].reverse().map((c) => ({
  slug: c.slug,
  title: c.title,
  summary: c.summary,
  category: c.category,
  demo: `${c.demo}?variant=${c.examples[0]?.id ?? "default"}`,
  words: [c.title, c.slug, c.summary, ...c.tags].join(" ").toLowerCase(),
}));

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

        {/* ---------- live wall ---------- */}
        <section id="live" data-chapter="Live" className={SECTION}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={H2}>
              Go on, touch them.
              <br />
              <span className="text-neutral-500">Every tile is the real thing.</span>
            </h2>
            <div className="lg:pr-16 2xl:pr-0">
              <LiveWall total={CATALOG.length} />
            </div>
          </div>
        </section>

        {/* ---------- library ---------- */}
        <section id="library" data-chapter="Library" className={`${SECTION} bg-white text-black`}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={H2}>
              {CATALOG.length} components.
              <br />
              <span className="text-neutral-500 pointer-fine:hidden">All in one place.</span>
              <span className="hidden text-neutral-500 pointer-fine:inline">Point at one to see it move.</span>
            </h2>
            <div className="lg:pr-16 2xl:pr-0">
              <LibraryIndex items={INDEX} categories={CATEGORIES.map((c) => c.name)} />
            </div>
          </div>
        </section>

        {/* ---------- install ---------- */}
        <section id="install" data-chapter="Install" className={SECTION}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={H2}>
              One command.
              <br />
              <span className="text-neutral-500">Then it&apos;s your code.</span>
            </h2>
            <div className="lg:pr-16 2xl:pr-0">
              <InstallSteps />
            </div>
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
