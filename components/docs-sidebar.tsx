"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { CATALOG } from "@/lib/catalog";

/* Left navigation for /components: getting started, then every component (newest marked). */
export function DocsSidebar() {
  const path = usePathname();
  const latest = CATALOG[CATALOG.length - 1]?.slug;
  const item = (href: string, label: string, badge?: string) => {
    const active = path === href || path === href.replace(/\/$/, "");
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors ${
            active ? "bg-white/10 font-semibold text-white" : "text-neutral-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          {label}
          {badge ? <span className="rounded-full bg-white px-1.5 py-px font-mono text-[9px] font-semibold tracking-wider text-black uppercase">{badge}</span> : null}
        </Link>
      </li>
    );
  };
  return (
    <nav aria-label="Documentation" className="text-sm">
      <p className="px-3 font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">Getting started</p>
      <ul className="mt-2 space-y-0.5">{item("/components/introduction/", "Introduction")}</ul>
      <p className="mt-8 px-3 font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">Components</p>
      <ul className="mt-2 space-y-0.5">{CATALOG.map((c) => item(`/components/${c.slug}/`, c.title, c.slug === latest ? "New" : undefined))}</ul>
    </nav>
  );
}
