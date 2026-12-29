import Link from "next/link";

import { InstallSteps } from "@/components/install-steps";
import { LiveHero } from "@/components/live-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, REPO } from "@/lib/catalog";

const PAGE = "mx-auto w-full max-w-[1440px] px-4 sm:px-10";
const GAP = "py-[clamp(88px,10vw,160px)]";
const H2 = "text-[clamp(2.5rem,5.4vw,5rem)] leading-[0.95] font-black tracking-[-0.055em]";

const NEWEST = [...CATALOG].reverse().slice(0, 5);

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* ---------- the components themselves ---------- */}
        <LiveHero total={CATALOG.length} />

        {/* ---------- how to get one ---------- */}
        <section id="install" className={`${PAGE} ${GAP}`}>
          <h2 className={H2}>
            One command.
            <span className="block text-neutral-500">Then it&apos;s your code.</span>
          </h2>
          <InstallSteps />
        </section>

        {/* ---------- the last word ---------- */}
        <section className="bg-white text-black">
          <div className={`${PAGE} ${GAP} grid items-end gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,1fr)_400px]`}>
            <div>
              <h2 className="text-[clamp(3rem,9.4vw,9rem)] leading-[0.88] font-black tracking-[-0.06em]">
                Pick one.
                <br />
                Make it yours.
              </h2>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/components/" className="inline-flex h-12 items-center rounded-full bg-black px-7 font-semibold text-white transition-colors hover:bg-neutral-700">Browse components</Link>
                <a href={`${REPO}/issues/new`} className="inline-flex h-12 items-center rounded-full border border-black/25 px-6 font-semibold transition-colors hover:bg-black/[0.06]">Ask for one</a>
              </div>
            </div>
            <div>
              <h3 className="text-[17px] text-neutral-600">The newest</h3>
              <ul className="mt-2">
                {NEWEST.map((c) => (
                  <li key={c.slug} className="border-t border-black/15 first:border-t-0">
                    <Link href={`/components/${c.slug}/`} className="block py-3.5 text-[22px] font-bold tracking-[-0.03em] underline-offset-4 hover:underline">{c.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
