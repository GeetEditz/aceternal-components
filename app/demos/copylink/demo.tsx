"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { CopyLink } from "@/registry/copylink/copylink";

const VARIANTS = ["default", "light", "code", "small"] as const;
const PAGE = { default: "#ffffff", light: "#1f5fe0", code: "#101012", small: "#f4f4f5" };

export function CopyLinkDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={PAGE[v]} dark={v === "light" || v === "code"} width={620}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", justifyItems: "center" }}>
        {v === "default" ? <CopyLink value="https://components.aceternal.in/components/peek/" size={60} /> : null}
        {v === "light" ? <CopyLink value="https://persona.aceternal.in/" size={60} paper="#ffffff" ink="#17171a" accent="#ffd23f" accentInk="#17171a">Share this page</CopyLink> : null}
        {v === "code" ? <CopyLink value="npx shadcn@latest add https://components.aceternal.in/r/copylink.json" show="shadcn add copylink" done="Now paste it" size={60} paper="#26262b" accent="#3ecf8e" accentInk="#0b1a13">Copy command</CopyLink> : null}
        {v === "small" ? <CopyLink value="https://components.aceternal.in/" size={40} paper="#ffffff" ink="#17171a" /> : null}
      </div>
    </Stage>
  );
}
