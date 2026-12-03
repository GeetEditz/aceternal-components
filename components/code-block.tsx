import { CopyButton } from "@/components/copy-button";

/* A dark code panel with a filename bar and a copy button. Optionally collapsed to a fixed height. */
export function CodeBlock({ code, filename, maxHeight }: { code: string; filename?: string; maxHeight?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/12 bg-neutral-950">
      <div className="flex items-center justify-between border-b border-white/10 py-1 pr-1 pl-4">
        <span className="font-mono text-xs text-neutral-500">{filename ?? "code"}</span>
        <CopyButton text={code} label={`Copy ${filename ?? "code"}`} />
      </div>
      <pre className="no-scrollbar [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] overflow-auto p-4 font-mono text-[13px] leading-[1.7] text-neutral-200" style={maxHeight ? { maxHeight } : undefined}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
