"use client";

import type { CSSProperties } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Peek } from "@/registry/peek/peek";

import { Bakery, Code, Lido } from "./banners";

const VARIANTS = ["default", "dark", "article", "banner"] as const;
const PAGE = { default: "#ffffff", dark: "#0c0c0e", article: "#f3f3f1", banner: "#ffc928" };
const REPO = "https://github.com/GeetEditz/aceternal-components";
const big: CSSProperties = { margin: "30vh 0 0", fontSize: "clamp(1.75rem, 4.6vw, 3.25rem)", lineHeight: 1.24, fontWeight: 600, letterSpacing: "-.045em" };
const small: CSSProperties = { margin: "0 0 1em", fontSize: 19, lineHeight: 1.6, letterSpacing: "-.012em" };

export function PeekDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const dark = v === "dark", foot = dark ? { paper: "#222226", ink: "#f4f4f5" } : {};
  return (
    <Stage bg={PAGE[v]} dark={dark} width={v === "article" ? 560 : 860}>
      {v === "default" || dark ? (
        <p style={big}>
          We build <Peek href="https://components.aceternal.in/demos/coverflow/" title="CoverFlow" color="#ff4f2e" {...foot}>components that move</Peek>, draw <Peek href="https://persona.aceternal.in/" title="Persona" color={dark ? "#a78bfa" : "#7c3aed"} {...foot}>faces for apps</Peek> and run <Peek href="https://www.aceternal.in/" title="Aceternal" color={dark ? "#5b9bff" : "#2563eb"} {...foot}>a team of agents</Peek>. The code is <Peek href={REPO} title="GitHub" banner={<Code />} color="#1f9d63" {...foot}>open to everyone</Peek>.
        </p>
      ) : null}
      {v === "article" ? (
        <div style={{ marginTop: "34vh" }}>
          <p style={small}>A link asks you to leave before you know where to. Most people would like a look first. This one <Peek href="https://components.aceternal.in/demos/lyrics/" title="Lyrics" color="#17171a" width={360}>shows you the place</Peek> and lets you walk around in it.</p>
          <p style={{ ...small, margin: 0 }}>If you like it there, press the word and go. If not, <Peek href="https://persona.aceternal.in/" title="Persona" color="#17171a" width={360}>move on</Peek>, and you are still on the same line.</p>
        </div>
      ) : null}
      {v === "banner" ? <p style={{ ...big, color: "#1b1340" }}>Saturday: <Peek href="https://example.com/lido" title="Harbour lido" banner={<Lido />} color="#1f5fe0">a swim before eight</Peek>, then bread from <Peek href="https://example.com/bakery" title="The corner bakery" banner={<Bakery />} color="#d3202e">the corner bakery</Peek>.</p> : null}
    </Stage>
  );
}
