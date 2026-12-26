"use client";

import { useEffect, useState } from "react";
import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Thermostat, type ThermostatProps } from "@/registry/thermostat/thermostat";

function Kept({ start, room, ...p }: { start: number; room: number } & Partial<ThermostatProps>) {
  const [want, setWant] = useState(start);
  const [is, setIs] = useState(room);
  // The room follows slowly.
  useEffect(() => {
    const t = setInterval(() => setIs((v) => (Math.abs(want - v) < 0.1 ? want : +(v + Math.sign(want - v) * 0.1).toFixed(1))), 350);
    return () => clearInterval(t);
  }, [want]);
  return <Thermostat label="Living room" {...p} value={want} onChange={setWant} current={is} />;
}

const VARIANTS = ["default", "dark", "fahrenheit", "warm"] as const;
const PAGE = {"default":"#e4e4e9","dark":"#121214","fahrenheit":"#e4e4e9","warm":"#f4ecdc"};
const LOOK = { default: {}, dark: { rest: "#2c2c33" }, fahrenheit: {}, warm: { heat: "#b8380e", cool: "#1f6272", rest: "#3a2a1c" } };

export function ThermostatDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={380}><Kept key={v} {...(v === "fahrenheit" ? { start: 72, room: 66, min: 50, max: 86, step: 1 } : { start: 22, room: 18.5 })} {...LOOK[v]} /></Stage>;
}
