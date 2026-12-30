"use client";

import { Lighthouse } from "@/lib/demo-scenes";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Lens, type LensProps } from "@/registry/lens/lens";

const LOOK: Record<string, Partial<LensProps>> = {
  default: {},
  dark: { accent: "#ff8a5c", defaultZoom: 2 },
  photo: { stops: [{ value: 1, note: "35 mm" }, { value: 2, note: "70 mm" }, { value: 3, note: "105 mm" }], max: 4, focus: [0.3, 0.42] },
  warm: { accent: "#ff6a4d", defaultZoom: 5 },
};

const VARIANTS = ["default", "dark", "photo", "warm"] as const;
const PAGE = { default: "#ffb21a", dark: "#121214", photo: "#dfe8f5", warm: "#f4ecdc" };

export function LensDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={420}><Lens key={v} focus={[0.5, 0.48]} style={{ margin: "0 auto" }} {...LOOK[v]}>{v === "photo"
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src="/prints/moon.jpg" alt="" /> : <Lighthouse />}</Lens></Stage>;
}
