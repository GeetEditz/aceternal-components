"use client";

import { useVariant } from "@/lib/use-variant";
import { Register } from "@/registry/register/register";

const VARIANTS = ["default", "night", "two", "poster"] as const;

export function RegisterDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "night";
  const poster = v === "poster";
  return (
    <main style={{ background: poster ? "#2743d6" : dark ? "#000" : "#f4f1ea", color: poster || dark ? "#fff" : "#181613", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      {v === "default" ? (
        <Register lines={["WE MAKE", "THINGS THAT", "HOLD STILL"]} ghost="#e8481c">
          <p style={{ margin: 0, fontSize: 16, fontWeight: 500, opacity: 0.6 }}>A small studio for print and the web, since 2011.</p>
        </Register>
      ) : null}
      {v === "night" ? <Register lines={["Open late", "every", "Thursday"]} ghost="#8f7bff" /> : null}
      {v === "two" ? <Register lines={["Slow down.", "Read this."]} length={2} ghost="#e8481c" /> : null}
      {v === "poster" ? (
        <Register lines={["THE", "AUTUMN", "PRINT", "FAIR"]} width={0.72} ghost="#ffd23f">
          <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>12 to 14 October · The old tram depot</p>
        </Register>
      ) : null}
      <p style={{ margin: 0, padding: "18vh 8vw 30vh", textAlign: "center", opacity: 0.55, fontSize: 16 }}>And the page carries on from here.</p>
    </main>
  );
}
