"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Alloy } from "@/registry/alloy/alloy";

const VARIANTS = ["default", "colour", "dark", "sizes"] as const;
const row = { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 30 } as const;
const CROSS = <path d="M5.500 5.500l13 13M18.500 5.500l-13 13" />, PAUSE = <path d="M8.500 5v14M15.500 5v14" />, TICK = <path d="M4.500 12.800l5 5L19.500 7" />;

export function AlloyDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={v === "dark" ? "#17181a" : "#ffffff"} dark={v === "dark"} width={760}>
      <div style={row}>
        {v === "default" ? <Alloy size={72}>My Orders</Alloy> : null}
        {v === "colour" ? <><Alloy size={64} color="#ff9f1a" icon={PAUSE}>Hold on</Alloy><Alloy size={64} color="#ff4b3e" icon={CROSS}>Call it off</Alloy><Alloy size={64} color="#2f7bff" icon={TICK}>Looks right</Alloy></> : null}
        {v === "dark" ? <><Alloy dark size={72}>Send it up</Alloy><Alloy dark size={72} color="#ff5a36" icon={CROSS}>Abort</Alloy></> : null}
        {v === "sizes" ? <><Alloy size={44}>Small</Alloy><Alloy size={64}>Medium</Alloy><Alloy size={96}>Large</Alloy></> : null}
      </div>
    </Stage>
  );
}
