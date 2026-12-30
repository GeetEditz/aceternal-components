import { BrowseButton } from "@/components/browse-button";
import { InstallStage } from "@/components/install-stage";
import { LiveHero } from "@/components/live-hero";
import { Newest } from "@/components/newest";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, HOW_MANY, REPO } from "@/lib/catalog";

const NEWEST = [...CATALOG].reverse().slice(0, 5).map((c) => ({
  slug: c.slug,
  title: c.title,
  demo: `${c.demo}?variant=${c.examples[0]?.id ?? "default"}`,
}));

const STAGE = [...CATALOG].reverse().map(({ slug, title, summary, demo, tags, examples }) => ({ slug, title, summary, demo, tags, examples: examples.map(({ id, title }) => ({ id, title })) }));

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* ---------- the components themselves ---------- */}
        <LiveHero total={HOW_MANY} />

        {/* ---------- how to get one ---------- */}
        <InstallStage items={STAGE} />

        {/* ---------- the newest, playing ---------- */}
        <section aria-label="The newest" className="mx-auto w-full max-w-[1600px] px-5 py-[clamp(88px,9vw,150px)] sm:px-8">
          <Newest items={NEWEST} />
          <div className="mt-[clamp(56px,6vw,96px)] flex flex-wrap gap-3">
            <BrowseButton href="/components/">{`Browse all ${HOW_MANY}`}</BrowseButton>
            <a href={`${REPO}/issues/new`} className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 font-semibold transition-colors hover:bg-white/10">Ask for one</a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
