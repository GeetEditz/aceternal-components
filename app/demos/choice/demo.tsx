"use client";

import type { ReactNode } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Choice } from "@/registry/choice/choice";

const VARIANTS = ["default", "dark", "long", "small"] as const;
const PAGE = { default: "#f1efea", dark: "#0c0c0e", long: "#dbe7f5", small: "#ffffff" };
const Dot = ({ c }: { c: string }) => <span style={{ width: 12, height: 12, borderRadius: 6, background: c, boxShadow: "0 0 0 1.500px #ffffffb0" }} />;
const ROAST = [{ value: "light", label: "Light", mark: <Dot c="#c98a4b" /> }, { value: "medium", label: "Medium", mark: <Dot c="#8f5527" /> }, { value: "dark", label: "Dark", mark: <Dot c="#3c2114" /> }];
const GRIND = ["Whole bean", "Espresso", "Moka pot", "Aeropress", "Filter", "French press", "Cold brew"].map((l) => ({ value: l, label: l }));
const BAG = [{ value: "250", label: "250 g", note: "€9.50" }, { value: "500", label: "500 g", note: "€17" }, { value: "1000", label: "1 kg", note: "€31" }];
const STATE = [{ value: "todo", label: "To do", mark: <Dot c="#8b8b94" /> }, { value: "doing", label: "In progress", mark: <Dot c="#f5a524" /> }, { value: "review", label: "In review", mark: <Dot c="#8b7bff" /> }, { value: "done", label: "Done", mark: <Dot c="#3ecf8e" /> }];
const WHO = ["Nobody yet", "Ada", "Jonas", "Mei", "Tomás"].map((l) => ({ value: l, label: l }));
const CITY = ["Amsterdam", "Athens", "Barcelona", "Bergen", "Berlin", "Copenhagen", "Dublin", "Edinburgh", "Florence", "Ghent", "Hamburg", "Helsinki", "Istanbul", "Kraków", "Lisbon", "Ljubljana", "London", "Lyon", "Madrid", "Marseille", "Milan", "Naples", "Oslo", "Paris", "Porto", "Prague", "Riga", "Rome", "Stockholm", "Tallinn", "Vienna", "Vilnius", "Warsaw", "Zürich"].map((l) => ({ value: l, label: l }));
const SORT = ["Newest first", "Oldest first", "Name", "Size"].map((l) => ({ value: l, label: l }));

const Field = ({ name, children }: { name: string; children: ReactNode }) => <div style={{ display: "grid", gap: 8, fontSize: 16 }}><span style={{ fontSize: 15, opacity: 0.65, letterSpacing: "-.01em" }}>{name}</span>{children}</div>;

export function ChoiceDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const night = { paper: "#1c1c20", ink: "#f4f4f5", accent: "#f4f4f5", accentInk: "#17171a" };
  return (
    <Stage bg={PAGE[v]} dark={v === "dark"} width={v === "small" ? 170 : 340}>
      <div style={{ display: "grid", gap: 22 }}>
        {v === "default" ? <>
          <Field name="Roast"><Choice label="Roast" options={ROAST} defaultValue="medium" accent="#6b3d1e" /></Field>
          <Field name="Grind"><Choice label="Grind" options={GRIND} defaultValue="Aeropress" accent="#6b3d1e" /></Field>
          <Field name="Bag"><Choice label="Bag" options={BAG} defaultValue="500" accent="#6b3d1e" /></Field>
        </> : null}
        {v === "dark" ? <>
          <Field name="Status"><Choice label="Status" options={STATE} defaultValue="doing" {...night} /></Field>
          <Field name="Who"><Choice label="Who" options={WHO} defaultValue="Mei" {...night} /></Field>
        </> : null}
        {v === "long" ? <Field name="City"><Choice label="City" options={CITY} defaultValue="Lisbon" accent="#1f5fe0" /></Field> : null}
        {v === "small" ? <div style={{ fontSize: 15 }}><Choice label="Sort by" options={SORT} defaultValue="Name" height={38} accent="#ececef" accentInk="#17171a" /></div> : null}
      </div>
    </Stage>
  );
}
