"use client";

import { useVariant } from "@/lib/use-variant";
import { PinnedSteps } from "@/registry/pinned-steps/pinned-steps";

const VARIANTS = ["default", "left", "light", "accent"] as const;

const shell = "absolute inset-0 grid place-items-center p-10";
const STEPS = [
  {
    eyebrow: "Install",
    title: "One command adds it to your project.",
    body: "The shadcn CLI copies a single file into your components folder. No package to keep updated.",
    visual: (
      <div className={`${shell} bg-[radial-gradient(120%_90%_at_20%_0%,#3b2a7a,#0d0a1f_70%)]`}>
        <div className="w-full max-w-[420px] rounded-xl border border-white/10 bg-black/60 p-5 font-mono text-[13px] leading-7 text-neutral-300 shadow-2xl backdrop-blur">
          <p>
            <span className="text-neutral-500">$</span> npx shadcn add …/pinned-steps.json
          </p>
          <p className="text-emerald-400">✓ Created components/pinned-steps.tsx</p>
          <p className="text-neutral-500">Done in 1.2s</p>
        </div>
      </div>
    ),
  },
  {
    eyebrow: "Use",
    title: "Pass it your steps. Nothing else to wire.",
    body: "Each step is a title, some text and the visual to show while it's in focus. Scroll does the rest.",
    visual: (
      <div className={`${shell} bg-[radial-gradient(120%_90%_at_80%_0%,#0f5a52,#041311_70%)]`}>
        <pre className="w-full max-w-[440px] rounded-xl border border-white/10 bg-black/55 p-5 font-mono text-[13px] leading-6 text-neutral-300 shadow-2xl">
          {`<PinnedSteps
  steps={[
    { title: "Install", visual: <Term /> },
    { title: "Use", visual: <Code /> },
  ]}
/>`}
        </pre>
      </div>
    ),
  },
  {
    eyebrow: "Style",
    title: "Your colours, your type, your visuals.",
    body: "Visuals are any React you like: images, video, live components. Accent and side are props.",
    visual: (
      <div className={`${shell} bg-[radial-gradient(120%_90%_at_50%_100%,#7a3b16,#160a03_70%)]`}>
        <div className="grid grid-cols-4 gap-3">
          {["#f97316", "#facc15", "#f5f5f4", "#1c1917", "#ea580c", "#a16207", "#d6d3d1", "#44403c"].map((c) => (
            <span key={c} className="size-16 rounded-2xl shadow-xl ring-1 ring-white/10" style={{ background: c }} />
          ))}
        </div>
      </div>
    ),
  },
  {
    eyebrow: "Ship",
    title: "On small screens it becomes a simple list.",
    body: "Under the breakpoint each visual sits above its text, so nothing is pinned on a phone.",
    visual: (
      <div className={`${shell} bg-[radial-gradient(120%_90%_at_50%_0%,#1f3b70,#050a14_70%)]`}>
        <div className="flex items-end gap-6">
          <div className="h-[260px] w-[340px] rounded-xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl">
            <div className="h-3 w-24 rounded bg-white/20" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="h-24 rounded-lg bg-white/10" />
              <div className="h-24 rounded-lg bg-white/10" />
            </div>
            <div className="mt-3 h-3 w-40 rounded bg-white/10" />
          </div>
          <div className="h-[200px] w-[100px] rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-2xl">
            <div className="h-16 rounded-lg bg-white/10" />
            <div className="mt-2 h-2 w-12 rounded bg-white/20" />
            <div className="mt-6 h-16 rounded-lg bg-white/10" />
          </div>
        </div>
      </div>
    ),
  },
];

export function PinnedStepsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const light = v === "light";
  return (
    <main
      style={{ background: light ? "#f4f2ee" : "#000", color: light ? "#141414" : "#fff", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}
      className="px-6 sm:px-10"
    >
      <section className="mx-auto max-w-[1200px] pt-[14vh] pb-[30vh]">
        <p className="font-mono text-xs tracking-[0.18em] uppercase opacity-50">How it works · scroll</p>
        <h1 className="mt-4 max-w-[16ch] text-5xl leading-[0.95] font-black tracking-[-0.05em]">From install to shipped in four steps.</h1>
        <PinnedSteps
          steps={STEPS}
          side={v === "left" ? "left" : "right"}
          top={40}
          accent={v === "accent" ? "#ff6a3d" : light ? "#141414" : "#fff"}
          muted={light ? "rgba(20,20,20,.38)" : undefined}
          className="mt-16"
        />
      </section>
    </main>
  );
}
