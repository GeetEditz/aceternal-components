"use client";

import { useState } from "react";

import { Stage } from "@/lib/demo-stage";
import { useVariant } from "@/lib/use-variant";
import { Rooms, type Room, type RoomGroup } from "@/registry/rooms/rooms";

const PAINT: Record<string, Partial<RoomGroup>[]> = {
  default: [],
  dark: [{ color: "#ff5a36", ink: "#1a0a05" }, { color: "#2a2c33" }, { color: "#2a2c33" }],
  icons: [{ color: "#6a2be0" }, { color: "#0d6f8f" }, { color: "#b3246b" }],
  warm: [{ color: "#8f2d14" }, { color: "#2f4a34" }, { color: "#f0b429", ink: "#2a1a00" }],
};
const ICON: Record<string, string> = { kitchen: "M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 21v-7c-3 0-3-11 0-11z", living: "M4 12V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M3 12h3v4h12v-4h3v7H3z", bath: "M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0", study: "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" };
const ROOMS: Room[] = [{ id: "kitchen", name: "Kitchen", volume: 62 }, { id: "living", name: "Living room", volume: 38 }, { id: "bath", name: "Bathroom", volume: 24 }, { id: "study", name: "Study", volume: 45 }];
const GROUPS: RoomGroup[] = [{ id: "a", rooms: ["kitchen", "living"], color: "#e8371f", title: "Sunday Bread", by: "Otto Field", playing: true }, { id: "b", rooms: ["bath"], color: "#1746d1", title: "News at Eight", by: "Radio Two", playing: true }, { id: "c", rooms: ["study"], color: "#0b7a55", title: "Rain on Glass", by: "Ina Vale", playing: false }];
function House({ kind }: { kind: (typeof VARIANTS)[number] }) {
  const [rooms, setRooms] = useState(ROOMS), [groups, setGroups] = useState(() => GROUPS.map((g, i) => ({ ...g, ...PAINT[kind]?.[i] })));
  return <Rooms rooms={rooms} groups={groups} onRoomsChange={setRooms} onGroupsChange={setGroups} icon={kind === "icons" ? (r) => <svg aria-hidden viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={ICON[r.id]} /></svg> : undefined} />;
}

const VARIANTS = ["default", "dark", "icons", "warm"] as const;
const PAGE = { default: "#f2ede4", dark: "#121214", icons: "#ece6ff", warm: "#f4ecdc" };

export function RoomsDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return <Stage bg={PAGE[v]} dark={v === "dark"} width={440}><House key={v} kind={v} /></Stage>;
}
