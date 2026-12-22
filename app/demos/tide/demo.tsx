"use client";

import { useVariant } from "@/lib/use-variant";
import { Tide } from "@/registry/tide/tide";

const VARIANTS = ["default", "night", "islands", "coarse"] as const;

const SANS = "var(--font-geist-sans), system-ui, sans-serif";

function Title({ children, color = "#fff" }: { children: React.ReactNode; color?: string }) {
  return (
    <h2 style={{ margin: 0, fontFamily: SANS, fontSize: "clamp(3.2rem, 13vw, 12rem)", lineHeight: 0.84, fontWeight: 900, letterSpacing: "-0.06em", textTransform: "uppercase", color, textShadow: "0 4px 50px rgba(0,0,0,.45)" }}>{children}</h2>
  );
}

export function TideDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main style={{ background: "#12354b", fontFamily: SANS }}>
      {v === "default" ? (
        <Tide>
          <Title>
            Rising
            <br />
            water
          </Title>
        </Tide>
      ) : null}
      {v === "night" ? (
        <Tide sea={["#1c3a5e", "#050d1f"]} land={["#2b3550", "#3a4668", "#4d5b86", "#6b7bb0", "#93a3d8", "#c9d3f5"]} line="#c9d3f5" coast="#7fd6ff" seed={9}>
          <Title>
            After
            <br />
            dark
          </Title>
        </Tide>
      ) : null}
      {v === "islands" ? (
        <Tide seed={21} range={[0.45, 0.8]} readout={false} sea={["#3f9ab8", "#1b5b7a"]}>
          <Title>Islands</Title>
        </Tide>
      ) : null}
      {v === "coarse" ? (
        <Tide levels={8} scale={1.8} seed={5} line="#5b2d1a" land={["#f6e3c0", "#f0c98f", "#e2a45f", "#c97a3b", "#9d532a", "#6e3519"]} sea={["#8cc4d6", "#3d7f9c"]} coast="#fff8ee">
          <Title color="#161411">Low</Title>
        </Tide>
      ) : null}
    </main>
  );
}
