"use client";

import { useState } from "react";

import { CodeBlock } from "@/components/code-block";

/* A live demo in a frame, with Preview / Code tabs, a reload button and a full-screen link. */
export function DemoFrame({ src, code, title, height = 560 }: { src: string; code: string; title: string; height?: number }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [key, setKey] = useState(0);
  const tabClass = (on: boolean) =>
    `rounded-md px-3 py-1 text-sm transition-colors ${on ? "bg-white/10 font-semibold text-white" : "text-neutral-500 hover:text-neutral-200"}`;
  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-neutral-950">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 p-1.5">
        <div role="tablist" aria-label={`${title}: preview or code`} className="flex gap-1">
          <button type="button" role="tab" aria-selected={tab === "preview"} className={tabClass(tab === "preview")} onClick={() => setTab("preview")}>
            Preview
          </button>
          <button type="button" role="tab" aria-selected={tab === "code"} className={tabClass(tab === "code")} onClick={() => setTab("code")}>
            Code
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Reload the demo"
            onClick={() => {
              setTab("preview");
              setKey((k) => k + 1);
            }}
            className="grid size-8 place-items-center rounded-md text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4">
              <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" />
            </svg>
          </button>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            aria-label="Open the demo full screen"
            className="grid size-8 place-items-center rounded-md text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4">
              <path d="M14 4h6v6M20 4l-8 8M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
            </svg>
          </a>
        </div>
      </div>
      {tab === "preview" ? (
        <iframe key={key} src={src} title={title} loading="lazy" className="block w-full border-0 bg-black" style={{ height }} />
      ) : (
        <div className="p-3">
          <CodeBlock code={code} filename="page.tsx" />
        </div>
      )}
    </div>
  );
}
