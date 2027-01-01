"use client";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Admit } from "@/registry/admit/admit";

import { Lanes, Windows } from "./art";

const VARIANTS = ["default", "colour", "plain", "folded"] as const;
const PAGE = { default: "#eef0ec", colour: "#dcebf7", plain: "#f4f1ea", folded: "#e9e4f5" };
const CODE = "https://components.aceternal.in/components/admit/";

export function AdmitDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  const all = { size: 300, style: { margin: "0 auto" } };
  return (
    <Stage bg={PAGE[v]} width={340}>
      {v === "default" ? <Admit {...all} title="Rooftop Cinema" label="Screen two" color="#0f4a3c" colorInk="#fff6dc" art={<Windows />} code={CODE} number="RC 7261 5548" date="Sat, 16 Jan" time="8:30 pm" place="Mill Lane 4, fifth floor" /> : null}
      {v === "colour" ? <Admit {...all} title="Night Swim" label="Lanes one to four" color="#0f5fd0" art={<Lanes />} code={CODE} number="NS 0418 2270" date="Fri, 5 Mar" time="10 pm" place="Harbour Baths" /> : null}
      {v === "plain" ? <Admit {...all} title="Supper at Ada's" color="#17171a" code={CODE} number="Seat 7" date="Sun, 28 Feb" time="7 pm" place="Two doors down" /> : null}
      {v === "folded" ? <Admit {...all} defaultFolded title="Paper Boats" label="Inland Sea, live" color="#4a2bb8" colorInk="#ffe9f2" code={CODE} number="IS 3390 1127" date="Thu, 11 Feb" time="9 pm" place="Kitchen Light, small hall" /> : null}
    </Stage>
  );
}
