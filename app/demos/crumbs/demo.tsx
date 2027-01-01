"use client";

import { useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Crumbs, type Crumb } from "@/registry/crumbs/crumbs";

const VARIANTS = ["default", "dark", "words", "large"] as const;
const PAGE = { default: "#eceef2", dark: "#0c0c0e", words: "#ffffff", large: "#ffe27a" };
const TREE: Record<string, string[]> = {
  Studio: ["Clients", "Invoices"],
  Clients: ["Harbour House"],
  "Harbour House": ["Drawings", "Contracts and permits", "Photographs of the site"],
  Drawings: ["Second revision, approved", "First revision"],
  "Second revision, approved": ["Ground floor and garden", "Roof"],
  "Ground floor and garden": ["Kitchen", "Stairs"],
};
const START = ["Studio", "Clients", "Harbour House", "Drawings", "Second revision, approved", "Ground floor and garden"];
const Folder = <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M3 7.500A2.500 2.500 0 0 1 5.500 5h3.700c.7 0 1.300.3 1.800.8L12.300 7H18.500A2.500 2.500 0 0 1 21 9.500v7a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16.500z" fill="#5b9bff" /></svg>;
const step = (label: string): Crumb => ({ id: label, label, icon: Folder });
const SHOP = ["Garden", "Pots and planters", "For the balcony", "Terracotta, with a saucer", "Large"].map((label) => ({ id: label, label }));

function Files({ dark }: { dark?: boolean }) {
  const [at, setAt] = useState(() => START.map(step));
  const inside = TREE[at[at.length - 1]!.label] ?? [], line = dark ? "#ffffff1a" : "#17171a14";
  return (
    <div style={{ borderRadius: 18, background: dark ? "#1a1a1e" : "#fff", boxShadow: `0 0 0 1px ${line}, 0 30px 60px -30px #00000040`, overflow: "hidden" }}>
      <style>{`.crd{display:flex;align-items:center;gap:10px;width:100%;height:44px;padding:0 10px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;font-size:16px;letter-spacing:-.012em;text-align:left;cursor:pointer;transition:background-color .15s}.crd:hover{background:var(--soft)}`}</style>
      <Crumbs items={at} onSelect={(_, i) => setAt(at.slice(0, i + 1))} ink={dark ? "#f4f4f5" : undefined} wash={dark ? "#ffffff1a" : undefined} style={{ padding: 10, borderBottom: `1px solid ${line}`, fontSize: 15 }} />
      <div style={{ height: 152, padding: 10, boxSizing: "border-box" }}>
        {inside.map((l) => <button key={l} type="button" className="crd" onClick={() => setAt([...at, step(l)])}>{Folder}{l}</button>)}
        {inside.length ? null : <p style={{ margin: 0, height: "100%", display: "grid", placeItems: "center", fontSize: 15, opacity: 0.6 }}>Nothing in here yet</p>}
      </div>
    </div>
  );
}

function Shop({ size, ink, wash }: { size: number; ink?: string; wash?: string }) {
  const [n, setN] = useState(SHOP.length);
  return <Crumbs items={SHOP.slice(0, n)} onSelect={(_, i) => { setN(i + 1); setTimeout(() => setN(SHOP.length), 1600); }} ink={ink} wash={wash} style={{ fontSize: size }} />;
}

export function CrumbsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={v === "words" ? 460 : 700}>
      {v === "default" || v === "dark" ? <Files dark={v === "dark"} /> : null}
      {v === "words" ? <Shop size={16} /> : null}
      {v === "large" ? <Shop size={26} ink="#3b2a00" wash="#3b2a0018" /> : null}
    </Stage>
  );
}
