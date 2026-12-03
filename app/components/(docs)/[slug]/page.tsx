import { readFileSync } from "node:fs";
import path from "node:path";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CodeBlock } from "@/components/code-block";
import { DemoFrame } from "@/components/demo-frame";
import { GitHubIcon } from "@/components/icons";
import { InstallTabs } from "@/components/install-tabs";
import { Toc } from "@/components/toc";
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

const TOC = [
  { id: "preview", label: "Preview" },
  { id: "installation", label: "Installation" },
  { id: "usage", label: "Usage" },
  { id: "examples", label: "Examples" },
  { id: "how-it-works", label: "How it works" },
  { id: "props", label: "Props" },
  { id: "accessibility", label: "Accessibility" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

const H2 = "scroll-mt-28 text-[1.9rem] leading-none font-black tracking-[-0.04em]";
const H3 = "text-lg font-extrabold tracking-[-0.02em]";

export default async function ComponentPage({ params }: Params) {
  const entry = bySlug((await params).slug);
  if (!entry) notFound();

  const source = readFileSync(path.join(process.cwd(), entry.file), "utf8");
  const fileName = path.basename(entry.file);
  const index = CATALOG.indexOf(entry);
  const prev = CATALOG[index - 1];
  const next = CATALOG[index + 1];
  const name = entry.title.replace(/\s+/g, "");
  const exampleCode = (code: string) => `import { ${name} } from "${entry.importFrom}";\n\n${code}`;

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_200px]">
      <article className="min-w-0">
        {/* Header */}
        <p className="label">
          <Link href="/components/" className="hover:text-white">
            Components
          </Link>{" "}
          / {entry.title}
        </p>
        <h1 className="mt-3 text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.95] font-black tracking-[-0.05em]">{entry.title}</h1>
        <p className="mt-5 max-w-[68ch] text-lg leading-[1.6] text-neutral-400">{entry.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs text-neutral-500">
          {entry.tags.map((t) => (
            <span key={t} className="rounded-full border border-white/15 px-2.5 py-0.5">
              {t}
            </span>
          ))}
          <span className="ml-1">Added {entry.added}</span>
          <span aria-hidden>·</span>
          <a href={`${REPO}/blob/main/${entry.file}`} className="flex items-center gap-1.5 hover:text-white">
            <GitHubIcon className="size-3.5" />
            Source
          </a>
        </div>

        {/* Preview */}
        <section id="preview" aria-label="Preview" className="mt-10 scroll-mt-28">
          <DemoFrame src={entry.demo} title={`${entry.title} demo`} code={exampleCode(entry.examples[0]?.code ?? "")} height={600} />
          <p className="mt-3 text-sm text-neutral-500">Scroll inside the frame, or open it full screen.</p>
        </section>

        {/* Installation */}
        <section id="installation" className="mt-16 scroll-mt-28">
          <h2 className={H2}>Installation</h2>
          <h3 className={`${H3} mt-7`}>With the CLI</h3>
          <p className="mt-2 text-neutral-400">
            Copies the component into your project. Needs a <code>components.json</code>; see{" "}
            <Link href="/components/#setup" className="text-white underline underline-offset-4">
              one-time setup
            </Link>
            .
          </p>
          <div className="mt-4">
            <InstallTabs url={installUrl(entry.slug)} />
          </div>

          <h3 className={`${H3} mt-10`}>By hand</h3>
          <ol className="mt-4 space-y-6">
            <li className="flex gap-4">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/20 font-mono text-xs">1</span>
              <div className="min-w-0 flex-1">
                <p className="text-neutral-300">
                  Create <code>components/{fileName}</code> and paste in the source. It needs only React.
                </p>
                <div className="mt-4">
                  <CodeBlock code={source} filename={fileName} maxHeight={420} />
                </div>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/20 font-mono text-xs">2</span>
              <p className="text-neutral-300">
                Import it from wherever you put it, for example <code>{entry.importFrom}</code>.
              </p>
            </li>
          </ol>
        </section>

        {/* Usage */}
        <section id="usage" className="mt-16 scroll-mt-28">
          <h2 className={H2}>Usage</h2>
          <div className="mt-6">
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

        {/* Examples */}
        <section id="examples" className="mt-16 scroll-mt-28">
          <h2 className={H2}>Examples</h2>
          <div className="mt-6 space-y-12">
            {entry.examples.map((ex) => (
              <div key={ex.id} id={`example-${ex.id}`} className="scroll-mt-28">
                <h3 className={H3}>{ex.title}</h3>
                <p className="mt-1.5 mb-4 text-neutral-400">{ex.description}</p>
                <DemoFrame
                  src={`${entry.demo}?variant=${ex.id}`}
                  title={`${entry.title}: ${ex.title}`}
                  code={exampleCode(ex.code)}
                  height={420}
                />
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mt-16 scroll-mt-28">
          <h2 className={H2}>How it works</h2>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-xl border border-white/12 bg-white/10 sm:grid-cols-2">
            {entry.howItWorks.map((s, i) => (
              <li key={s.title} className="bg-black p-6">
                <p className="font-mono text-xs text-neutral-500">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-2 text-lg font-extrabold tracking-[-0.02em]">{s.title}</p>
                <p className="mt-1.5 text-neutral-400">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-neutral-400">{entry.internals}</p>
        </section>

        {/* Props */}
        <section id="props" className="mt-16 scroll-mt-28">
          <h2 className={H2}>Props</h2>
          <p className="mt-3 text-neutral-400">All optional.</p>
          <div className="no-scrollbar mt-5 overflow-x-auto rounded-xl border border-white/12">
            <table className="w-full min-w-[680px] text-left text-sm">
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

        {/* Accessibility */}
        <section id="accessibility" className="mt-16 scroll-mt-28">
          <h2 className={H2}>Accessibility</h2>
          <ul className="mt-6 space-y-3 text-neutral-300">
            {entry.accessibility.map((n) => (
              <li key={n} className="flex gap-3">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-neutral-500" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Troubleshooting */}
        <section id="troubleshooting" className="mt-16 scroll-mt-28">
          <h2 className={H2}>Troubleshooting</h2>
          <div className="mt-6 divide-y divide-white/10 rounded-xl border border-white/12">
            {entry.faq.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span aria-hidden className="text-neutral-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-neutral-400">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Footer: source and neighbours */}
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-8 text-sm">
          <a href={`${REPO}/blob/main/${entry.file}`} className="flex items-center gap-2 text-neutral-400 hover:text-white">
            <GitHubIcon className="size-4" />
            Edit on GitHub
          </a>
          <div className="flex gap-6">
            {prev ? (
              <Link href={`/components/${prev.slug}/`} className="text-neutral-400 hover:text-white">
                ← {prev.title}
              </Link>
            ) : (
              <Link href="/components/introduction/" className="text-neutral-400 hover:text-white">
                ← Introduction
              </Link>
            )}
            {next ? (
              <Link href={`/components/${next.slug}/`} className="text-neutral-400 hover:text-white">
                {next.title} →
              </Link>
            ) : null}
          </div>
        </div>
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-28">
          <Toc items={TOC} />
        </div>
      </aside>
    </div>
  );
}
