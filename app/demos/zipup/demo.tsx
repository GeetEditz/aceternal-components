"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Zipup } from "@/registry/zipup/zipup";

const VARIANTS = ["default", "zipped", "quick", "words"] as const;

export function ZipupDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const all = { style: { margin: "0 auto" } };
  return (
    <Stage bg="#f6f6f7" width={420}>
      {v === "default" ? <Zipup {...all} title="Brand kit" count={24} size={24.6} zipped={6.2} /> : null}
      {v === "zipped" ? <Zipup {...all} defaultZipped title="Receipts 2026" zipName="receipts.zip" count={118} size={61.4} zipped={9.8} /> : null}
      {v === "quick" ? <Zipup {...all} title="Harbour photos" count={42} size={88.2} zipped={71.5} seconds={1.6} files={[{ color: "#ff8a1f" }, { color: "#7c5cff" }, { color: "#14b8a6" }]} /> : null}
      {v === "words" ? <Zipup {...all} title="For the printer" count={9} size={12.4} zipped={3.1} words={["Pack it up", "Packing", "Packed", "Unpacking"]} /> : null}
    </Stage>
  );
}
