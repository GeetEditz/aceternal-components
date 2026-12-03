"use client";

import { useState } from "react";

import { CopyButton } from "@/components/copy-button";

const MANAGERS = [
  { id: "npm", cmd: (u: string) => `npx shadcn@latest add ${u}` },
  { id: "pnpm", cmd: (u: string) => `pnpm dlx shadcn@latest add ${u}` },
  { id: "bun", cmd: (u: string) => `bunx --bun shadcn@latest add ${u}` },
  { id: "yarn", cmd: (u: string) => `yarn dlx shadcn@latest add ${u}` },
];

/* The one-line install, per package manager. */
export function InstallTabs({ url }: { url: string }) {
  const [active, setActive] = useState("npm");
  const cmd = (MANAGERS.find((m) => m.id === active) ?? MANAGERS[0]!).cmd(url);
  return (
    <div className="overflow-hidden rounded-xl border border-white/12 bg-neutral-950">
      <div role="tablist" aria-label="Package manager" className="flex gap-1 border-b border-white/10 px-2 pt-2">
        {MANAGERS.map((m) => (
          <button
            key={m.id}
            role="tab"
            type="button"
            aria-selected={active === m.id}
            onClick={() => setActive(m.id)}
            className={`rounded-t-md px-3 py-1.5 font-mono text-xs transition-colors ${
              active === m.id ? "bg-white/10 text-white" : "text-neutral-500 hover:text-neutral-200"
            }`}
          >
            {m.id}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 py-2 pr-2 pl-4">
        <code className="no-scrollbar [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] min-w-0 flex-1 overflow-x-auto bg-transparent! p-0! font-mono text-[13px] whitespace-nowrap text-neutral-100">
          {cmd}
        </code>
        <CopyButton text={cmd} label="Copy install command" />
      </div>
    </div>
  );
}
