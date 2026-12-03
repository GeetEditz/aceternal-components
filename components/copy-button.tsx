"use client";

import { useState } from "react";

import { CheckIcon, CopyIcon } from "@/components/icons";

export function CopyButton({ text, label = "Copy", className = "" }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      aria-label={done ? "Copied" : label}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
      className={`grid size-8 shrink-0 place-items-center rounded-md text-neutral-400 transition-colors hover:bg-white/10 hover:text-white ${className}`}
    >
      {done ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
    </button>
  );
}
