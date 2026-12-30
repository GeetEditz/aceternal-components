"use client";

import { useState } from "react";

import { TownMap } from "@/lib/demo-scenes";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { DrawArea, type AreaPlace } from "@/registry/drawarea/drawarea";

const LINE = { default: undefined, dark: "#2b6bff", empty: "#0b8f55", warm: "#e0531f" };
const HOMES: AreaPlace[] = ([[.09, .13, 385], [.2, .33, 420], [.14, .56, 310], [.28, .12, 465], [.33, .42, 540], [.39, .25, 612], [.43, .53, 498], [.24, .7, 355], [.5, .13, 575], [.51, .38, 690], [.57, .58, 720], [.545, .26, 640], [.66, .53, 830], [.79, .33, 910], [.83, .13, 780], [.86, .5, 655], [.93, .3, 540], [.74, .62, 760], [.36, .64, 430], [.92, .66, 480]] as const).map(([x, y, p], i) => ({ id: `h${i}`, x, y, tag: `€${p}k` }));
const STREET = ["Mill Lane", "Canal Row", "Orchard Street", "Bridge Road", "Park Side", "Tanner Street", "Bell Yard", "Weir Walk", "Linden Row", "Corn Street"];
function Homes({ kind }: { kind: (typeof VARIANTS)[number] }) {
  const [inside, setInside] = useState<string[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const list = HOMES.filter((h) => !inside || inside.includes(h.id));
  return (
    <div className="grid w-full gap-4 md:grid-cols-[1fr_300px]">
      <DrawArea places={HOMES} active={active} onActiveChange={setActive} onChange={setInside} defaultArea={kind === "empty" ? undefined : [[.36, .16], [.5, .06], [.61, .2], [.64, .48], [.55, .64], [.4, .6], [.31, .42]]} accent={LINE[kind]} style={{ height: 560, borderRadius: 28 }}><TownMap /></DrawArea>
      <div className="no-scrollbar flex gap-2 overflow-auto md:h-[560px] md:flex-col">
        {list.map((h) => { const i = Number(h.id.slice(1)); return (
          <div key={h.id} onPointerEnter={() => setActive(h.id)} onPointerLeave={() => setActive(null)} style={{ padding: "14px 18px", borderRadius: 20, background: active === h.id ? "#14161a" : "#fff", color: active === h.id ? "#fff" : "#14161a", flex: "none", transition: "background .18s,color .18s", minWidth: 180 }}>
            <div style={{ fontSize: 24, fontWeight: 760, letterSpacing: "-.045em" }}>{h.tag}</div><div style={{ fontSize: 16 }}>{4 + ((i * 7) % 60)} {STREET[i % 10]}</div>
          </div>); })}
      </div>
    </div>
  );
}

const VARIANTS = ["default", "dark", "empty", "warm"] as const;
const PAGE = { default: "#cfe6d2", dark: "#121214", empty: "#dfe8f5", warm: "#f4ecdc" };

export function DrawAreaDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={1080}><Homes key={v} kind={v} /></Stage>;
}
