import type { Metadata } from "next";
import Link from "next/link";

import { BrowseButton } from "@/components/browse-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, HOW_MANY } from "@/lib/catalog";

export const metadata: Metadata = { title: "Not found", robots: { index: false } };

/* 404: written like a page of the index, with the missing entry struck through at the end. */
export default function NotFound() {
  const latest = [...CATALOG].slice(-4).reverse();
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-dvh flex-col justify-center px-4 pt-32 pb-20 sm:px-10">
        <div className="mx-auto grid w-full max-w-[1200px] gap-16 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <p className="label animate-fade-up">Error 404 · Not found</p>
            <h1 className="animate-fade-up mt-4 text-[clamp(3rem,8vw,6.5rem)] leading-[0.9] font-black tracking-[-0.06em] [animation-delay:80ms]">
              Not in
              <br />
              <span className="text-neutral-600">the index.</span>
            </h1>
            <p className="animate-fade-up mt-8 max-w-[44ch] text-lg leading-[1.55] text-neutral-400 [animation-delay:160ms]">
              The page you asked for doesn&apos;t exist, or it moved. Every component we&apos;ve published is one click away.
            </p>
            <div className="animate-fade-up mt-10 flex flex-wrap items-center gap-4 [animation-delay:240ms]">
              <BrowseButton href="/components/">Browse components</BrowseButton>
              <Link href="/" className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 font-semibold hover:bg-white/10">
                Back home
              </Link>
            </div>
          </div>

          <div className="animate-fade-up [animation-delay:320ms]">
            <p className="flex items-baseline justify-between border-b-2 border-white pb-3 font-mono text-xs tracking-[0.15em] text-neutral-500 uppercase">
              <span>Latest</span>
              <span>{HOW_MANY} components</span>
            </p>
            <ol>
              {latest.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/components/${e.slug}/`}
                    className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b border-white/12 py-4 transition-colors hover:text-white sm:grid-cols-[4rem_1fr_auto]"
                  >
                    <span className="font-mono text-sm text-neutral-500">{String(CATALOG.indexOf(e) + 1).padStart(3, "0")}</span>
                    <span className="text-lg font-extrabold tracking-[-0.03em] text-neutral-200 group-hover:text-white">{e.title}</span>
                    <span aria-hidden className="text-neutral-500 transition-transform group-hover:translate-x-1 group-hover:text-white">
                      →
                    </span>
                  </Link>
                </li>
              ))}
              <li className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b border-dashed border-white/15 py-4 text-neutral-600 sm:grid-cols-[4rem_1fr_auto]">
                <span className="font-mono text-sm">404</span>
                <span className="text-lg font-extrabold tracking-[-0.03em] line-through decoration-1">This page</span>
                <span className="font-mono text-[11px] tracking-[0.12em] uppercase">Missing</span>
              </li>
            </ol>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
