import { readFileSync } from "node:fs";
import path from "node:path";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CodeBlock } from "@/components/code-block";
import { GitHubIcon } from "@/components/icons";
import { InstallTabs } from "@/components/install-tabs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { bySlug, CATALOG, installUrl, REPO } from "@/lib/catalog";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CATALOG.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const entry = bySlug((await params).slug);
  if (!entry) return {};
  return {
    title: entry.title,
    description: entry.summary,
    alternates: { canonical: `/components/${entry.slug}/` },
    openGraph: { title: `${entry.title} · Aceternal Components`, description: entry.summary },
  };
}

const H2 = "text-[clamp(1.6rem,3vw,2.2rem)] leading-none font-black tracking-[-0.04em]";

export default async function ComponentPage({ params }: Params) {
  const entry = bySlug((await params).slug);
  if (!entry) notFound();

  const source = readFileSync(path.join(process.cwd(), entry.file), "utf8");
  const fileName = path.basename(entry.file);
  const index = CATALOG.indexOf(entry);
  const prev = CATALOG[index - 1];
  const next = CATALOG[index + 1];

  return (
    <>
      <SiteHeader />
      <main className="px-4 pt-32 pb-24 sm:px-10">
        <article className="mx-auto max-w-[1100px]">
          <p className="label">
            <Link href="/#library" className="hover:text-white">
              Components
            </Link>{" "}
            / {entry.title}
          </p>
          <h1 className="mt-4 text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-black tracking-[-0.05em]">{entry.title}</h1>
          <p className="mt-5 max-w-[62ch] text-xl leading-[1.5] text-neutral-400">{entry.description}</p>
          <p className="mt-5 flex flex-wrap items-center gap-2 font-mono text-xs text-neutral-500">
            {entry.tags.map((t) => (
              <span key={t} className="rounded-full border border-white/15 px-2.5 py-0.5">
                {t}
              </span>
            ))}
            <span className="ml-2">Added {entry.added}</span>
          </p>

          {/* Preview */}
          <section aria-labelledby="preview" className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <h2 id="preview" className={H2}>
                Preview
              </h2>
              <a href={entry.demo} className="text-sm text-neutral-400 underline underline-offset-4 hover:text-white">
                Open full demo ↗
              </a>
            </div>
            <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-black p-1.5">
              <iframe src={entry.demo} title={`${entry.title} demo`} className="h-[640px] w-full rounded-xl border-0" />
            </div>
            <p className="mt-3 text-sm text-neutral-500">Scroll inside the frame. The component needs a window at least 640px wide in this demo.</p>
          </section>

          {/* Installation */}
          <section aria-labelledby="install" className="mt-20">
            <h2 id="install" className={H2}>
              Installation
            </h2>
            <p className="mt-4 text-neutral-400">
              One command copies the component into your project (into <code>components/</code>, set by your{" "}
              <code>components.json</code>).
            </p>
            <div className="mt-5">
              <InstallTabs url={installUrl(entry.slug)} />
            </div>
            <details className="group mt-6 rounded-xl border border-white/12">
              <summary className="cursor-pointer list-none px-4 py-3 font-semibold marker:hidden">
                <span className="mr-2 inline-block transition-transform group-open:rotate-90">›</span>
                Or install by hand
              </summary>
              <div className="border-t border-white/10 p-4">
                <p className="text-neutral-400">
                  Copy this file to <code>components/{fileName}</code>. It needs only React.
                </p>
                <div className="mt-4">
                  <CodeBlock code={source} filename={fileName} maxHeight={480} />
                </div>
              </div>
            </details>
          </section>

          {/* Usage */}
          <section aria-labelledby="usage" className="mt-20">
            <h2 id="usage" className={H2}>
              Usage
            </h2>
            <div className="mt-5">
              <CodeBlock code={entry.usage} filename="page.tsx" />
            </div>
            <ul className="mt-6 space-y-3 text-neutral-300">
              {entry.notes.map((n) => (
                <li key={n} className="flex gap-3">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-neutral-500" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Props */}
          <section aria-labelledby="props" className="mt-20">
            <h2 id="props" className={H2}>
              Props
            </h2>
            <div className="mt-5 overflow-x-auto rounded-xl border border-white/12">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-white/12 bg-white/[0.03] font-mono text-xs text-neutral-500 uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">Prop</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Default</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.props.map((p) => (
                    <tr key={p.name} className="border-b border-white/8 last:border-0">
                      <td className="px-4 py-3 font-mono text-[13px] whitespace-nowrap text-white">{p.name}</td>
                      <td className="px-4 py-3 font-mono text-[12px] text-neutral-400">{p.type}</td>
                      <td className="px-4 py-3 font-mono text-[12px] whitespace-nowrap text-neutral-400">{p.default}</td>
                      <td className="px-4 py-3 text-neutral-300">{p.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Source and navigation */}
          <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-8">
            <a href={`${REPO}/blob/main/${entry.file}`} className="flex items-center gap-2 text-neutral-400 hover:text-white">
              <GitHubIcon className="size-4" />
              View source on GitHub
            </a>
            <div className="flex gap-6 text-sm">
              {prev ? (
                <Link href={`/components/${prev.slug}/`} className="text-neutral-400 hover:text-white">
                  ← {prev.title}
                </Link>
              ) : null}
              {next ? (
                <Link href={`/components/${next.slug}/`} className="text-neutral-400 hover:text-white">
                  {next.title} →
                </Link>
              ) : null}
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
