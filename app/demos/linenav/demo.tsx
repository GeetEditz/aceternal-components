"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { LineNav, type LineNavItem } from "@/registry/linenav/linenav";

const list = (names: string): LineNavItem[] => names.split(", ").map((title) => ({ title, href: `#${title.toLowerCase().replace(/ /g, "-")}` }));
const CHAPTERS = list("Stocks and broths, Soups, Noodles, Rice and grains, Pickles, Fish on the grill, Slow Sunday stews, Bread, Fruit and cream, Things in jars");
const HERBS = list("Angelica, Basil, Bay, Borage, Chamomile, Chervil, Chives, Coriander, Dill, Fennel, Hyssop, Lavender, Lemon balm, Lovage, Marjoram, Mint, Oregano, Parsley, Rosemary, Sage, Savory, Sorrel, Tarragon, Thyme");
const TRIP = list("Before you go, Getting there, Where to sleep, What to eat, Walks, When it rains");

const VARIANTS = ["default", "dark", "long", "warm"] as const;
const PAGE = { default: "#ffffff", dark: "#09090b", long: "#dff1e4", warm: "#ff5b2e" };
const INK = { default: "#09090b", dark: "#fafafa", long: "#0b3d22", warm: "#1c0a04" };

export function LineNavDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  // The demo stays where it is; on a real page the links go somewhere.
  const stay = (_: LineNavItem, e: { preventDefault: () => void }) => e.preventDefault();
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={240}>
      <div style={{ color: INK[v] }}>
        {v === "long" ? (
          <div className="no-scrollbar" style={{ height: 300, overflowY: "auto", overscrollBehavior: "contain", padding: "0 4px", maskImage: "linear-gradient(transparent, #000 36px, #000 calc(100% - 36px), transparent)" }}>
            <LineNav key={v} items={HERBS} defaultActive="#mint" onPick={stay} label="Herbs" />
          </div>
        ) : <LineNav key={v} items={v === "warm" ? TRIP : CHAPTERS} defaultActive={v === "warm" ? "#walks" : "#noodles"} ticks={v === "warm" ? 4 : 2} onPick={stay} label="Chapters" />}
      </div>
    </Stage>
  );
}
