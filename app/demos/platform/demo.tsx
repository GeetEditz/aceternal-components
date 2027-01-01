"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Platform } from "@/registry/platform/platform";

const VARIANTS = ["default", "open", "colour", "long"] as const;
const EXITS = [{ id: "a", label: "Exit A", door: 2 }, { id: "b", label: "Lift B", door: 11 }];

export function PlatformDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "colour" ? "#eaf1f8" : "#f7f7f6"} width={v === "long" ? 860 : 591}>
      {/* Room for the platform, so that nothing jumps when it opens. */}
      <div style={{ minHeight: 420 }}>
        {v === "default" ? <Platform from="Park St" to="Museum" exits={EXITS} /> : null}
        {v === "open" ? <Platform defaultOpen defaultExit="b" from="Harbour" to="Old Town" exits={[{ id: "a", label: "Ferry", door: 1 }, { id: "b", label: "Market", door: 6 }, { id: "c", label: "Lift", door: 12 }]} /> : null}
        {v === "colour" ? <Platform defaultOpen from="Nord" to="Airport" color="#0a66d8" ground="#f4f8fc" ink="#12263c" exits={[{ id: "1", label: "Terminal 1", door: 3 }, { id: "2", label: "Terminal 2", door: 10 }]} /> : null}
        {v === "long" ? <Platform defaultOpen cars={6} from="Central" to="Stadium" color="#0f8a55" exits={[{ id: "n", label: "North Gate", door: 2 }, { id: "l", label: "Lift", door: 9 }, { id: "s", label: "South Gate", door: 17 }]} /> : null}
      </div>
    </Stage>
  );
}
