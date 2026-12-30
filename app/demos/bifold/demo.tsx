"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Bifold } from "@/registry/bifold/bifold";

import { Cover, Inside } from "./card";
import { InviteCover, InviteInside } from "./invite";

const VARIANTS = ["default", "dark", "invite", "open"] as const;
const PAGE = { default: "#dcdcd8", dark: "#34343a", invite: "#eceaf4", open: "#c9d3dc" };

export function BifoldDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={760}>
      {v === "invite"
        ? <Bifold key={v} cover={<InviteCover />} inside={<InviteInside />} width={360} label="invitation" />
        : <Bifold key={v} cover={<Cover />} inside={<Inside />} width={360} radius={8} paper="#f8f8f6" defaultOpen={v === "open"} label="Aceternal card" />}
    </Stage>
  );
}
