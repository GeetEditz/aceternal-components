"use client";

import { useVariant } from "@/lib/use-variant";
import { PullTab } from "@/registry/pull-tab/pull-tab";

const VARIANTS = ["default", "dark", "open", "row"] as const;

const Specs = () => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
    <dt className="opacity-55">Case</dt>
    <dd>40 mm, polished steel</dd>
    <dt className="opacity-55">Movement</dt>
    <dd>Hand-wound, 42 h reserve</dd>
    <dt className="opacity-55">Water</dt>
    <dd>30 m</dd>
    <dt className="opacity-55">Strap</dt>
    <dd>Calf leather, 20 mm</dd>
  </dl>
);

const Face = ({ k, title, sub, price }: { k: string; title: string; sub: string; price?: string }) => (
  <div className="p-6">
    <p className="font-mono text-[11px] tracking-[0.16em] uppercase opacity-50">{k}</p>
    <p className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">{title}</p>
    <p className="mt-1 opacity-60">{sub}</p>
    {price ? <p className="mt-5 text-lg font-semibold">{price}</p> : null}
  </div>
);

const PLANS = [
  { id: "s", name: "Studio", price: "$12 / mo", detail: "3 projects, 10 GB, email support." },
  { id: "t", name: "Team", price: "$36 / mo", detail: "Unlimited projects, 100 GB, shared libraries." },
  { id: "e", name: "Enterprise", price: "Talk to us", detail: "SSO, audit logs, a named contact." },
];

export function PullTabDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#f6f5f1]" />;
  const dark = v === "dark";
  return (
    <main className={`flex min-h-dvh items-start justify-center px-6 pt-16 pb-40 ${dark ? "bg-[#100e0c]" : "bg-[#f6f5f1]"} text-neutral-900`}>
      {v === "row" ? (
        <div className="flex flex-wrap justify-center gap-8">
          {PLANS.map((p) => (
            <PullTab key={p.id} label={`${p.name} details`} width={240} tabText="Details" panel={<p className="text-sm leading-relaxed">{p.detail}</p>}>
              <Face k="Plan" title={p.name} sub="Billed monthly" price={p.price} />
            </PullTab>
          ))}
        </div>
      ) : dark ? (
        <PullTab
          label="Ingredients"
          tabText="More"
          ribbon="#7a1f1f"
          width={340}
          cardStyle={{ background: "#1c1a17", color: "#f2ede4" }}
          panelStyle={{ background: "#2a2621", color: "#e8e1d4" }}
          panel={<p className="text-sm leading-relaxed">Single-origin cacao, cane sugar, cocoa butter, Maldon salt. Made in small batches; keeps for six months somewhere cool.</p>}
        >
          <Face k="No. 7 · 70%" title="Dark, salted" sub="A bar for the end of the day." />
        </PullTab>
      ) : (
        <PullTab label={v === "open" ? "Terms" : "Specifications"} defaultOpen={v === "open"} panel={<Specs />}>
          <Face k="Ref. 001" title="Dress watch" sub="Steel, white dial, small seconds." price="$1,480" />
        </PullTab>
      )}
    </main>
  );
}
