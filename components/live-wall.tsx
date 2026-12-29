"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";

import { DemoTile } from "@/lib/demo-tile";

/** How a tile plays by itself: keys sent to a part of it, or buttons pressed in turn. */
type Play = { on: string; keys: string[]; every?: number } | { click: string[]; every?: number };
type Tile = { slug: string; title: string; Demo: ComponentType; rows: number; bg: string; at: { variant?: string; pad?: string }; play?: Play };

const TILES: Tile[] = [
  { slug: "thermostat", title: "Thermostat", Demo: dynamic(() => import("@/app/demos/thermostat/demo").then((m) => m.ThermostatDemo), { ssr: false }), rows: 15, bg: "#e4e4e9", at: {}, play: { on: "[role=slider]", keys: ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp"] } },
  { slug: "photozoom", title: "PhotoZoom", Demo: dynamic(() => import("@/app/demos/photozoom/demo").then((m) => m.PhotoZoomDemo), { ssr: false }), rows: 15, bg: "#ffffff", at: { pad: "0" }, play: { click: [".phz-bar button:nth-child(1)", ".phz-bar button:nth-child(3)", ".phz-bar button:nth-child(4)", ".phz-bar button:nth-child(2)"], every: 2600 } },
  { slug: "moodslider", title: "MoodSlider", Demo: dynamic(() => import("@/app/demos/moodslider/demo").then((m) => m.MoodSliderDemo), { ssr: false }), rows: 13, bg: "#7a2bd0", at: {}, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight"], every: 420 } },
  { slug: "overpass", title: "Overpass", Demo: dynamic(() => import("@/app/demos/overpass/demo").then((m) => m.OverpassDemo), { ssr: false }), rows: 8, bg: "#f6ebdf", at: {} },
  { slug: "shelf", title: "Shelf", Demo: dynamic(() => import("@/app/demos/shelf/demo").then((m) => m.ShelfDemo), { ssr: false }), rows: 18, bg: "#ffffff", at: {}, play: { click: [".shf-hit"], every: 2200 } },
  { slug: "coverflow", title: "CoverFlow", Demo: dynamic(() => import("@/app/demos/coverflow/demo").then((m) => m.CoverFlowDemo), { ssr: false }), rows: 14, bg: "#ffffff", at: {}, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft"], every: 1300 } },
  { slug: "wallet", title: "Wallet", Demo: dynamic(() => import("@/app/demos/wallet/demo").then((m) => m.WalletDemo), { ssr: false }), rows: 15, bg: "#f4f4f5", at: {}, play: { click: ["[role=radio][aria-checked=true]", "[role=radio]:nth-of-type(2)", "[role=radio][aria-checked=true]", "[role=radio]:nth-of-type(3)", "[role=radio][aria-checked=true]", "[role=radio]:nth-of-type(1)"], every: 1500 } },
  { slug: "equalizer", title: "Equalizer", Demo: dynamic(() => import("@/app/demos/equalizer/demo").then((m) => m.EqualizerDemo), { ssr: false }), rows: 16, bg: "#ffffff", at: {}, play: { click: ["button:nth-of-type(2)", "button:nth-of-type(3)"], every: 1700 } },
  { slug: "trivision", title: "Trivision", Demo: dynamic(() => import("@/app/demos/trivision/demo").then((m) => m.TrivisionDemo), { ssr: false }), rows: 11, bg: "#000000", at: {} },
  { slug: "beatgrid", title: "BeatGrid", Demo: dynamic(() => import("@/app/demos/beatgrid/demo").then((m) => m.BeatGridDemo), { ssr: false }), rows: 20, bg: "#121214", at: { variant: "dark" } },
  { slug: "wheel", title: "Wheel", Demo: dynamic(() => import("@/app/demos/wheel/demo").then((m) => m.WheelDemo), { ssr: false }), rows: 11, bg: "#121214", at: { variant: "dark" }, play: { on: "[role=spinbutton]", keys: ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp", "ArrowUp", "ArrowUp"], every: 900 } },
  { slug: "poll", title: "Poll", Demo: dynamic(() => import("@/app/demos/poll/demo").then((m) => m.PollDemo), { ssr: false }), rows: 19, bg: "#f4f4f5", at: {}, play: { click: ["li:nth-child(2) .pll-opt", "li:nth-child(1) .pll-opt", "li:nth-child(3) .pll-opt"], every: 2400 } },
  { slug: "honeycomb", title: "Honeycomb", Demo: dynamic(() => import("@/app/demos/honeycomb/demo").then((m) => m.HoneycombDemo), { ssr: false }), rows: 18, bg: "#121214", at: { variant: "dark" } },
  { slug: "stories", title: "Stories", Demo: dynamic(() => import("@/app/demos/stories/demo").then((m) => m.StoriesDemo), { ssr: false }), rows: 19, bg: "#ffffff", at: { pad: "22px 56px" } },
  { slug: "bedtime", title: "Bedtime", Demo: dynamic(() => import("@/app/demos/bedtime/demo").then((m) => m.BedtimeDemo), { ssr: false }), rows: 19, bg: "#121214", at: { variant: "dark" }, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft"], every: 380 } },
  { slug: "smartstack", title: "SmartStack", Demo: dynamic(() => import("@/app/demos/smartstack/demo").then((m) => m.SmartStackDemo), { ssr: false }), rows: 10, bg: "#ffd23f", at: {}, play: { click: ["button[aria-label]:not([aria-current]) ~ button", "button[aria-label]"], every: 2400 } },
  { slug: "slideconfirm", title: "SlideConfirm", Demo: dynamic(() => import("@/app/demos/slideconfirm/demo").then((m) => m.SlideConfirmDemo), { ssr: false }), rows: 8, bg: "#121214", at: { variant: "dark" }, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight"], every: 700 } },
];

const dark = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11 < 140;

function TileBox({ tile, playing, lag, extra }: { tile: Tile; playing: boolean; lag: number; extra: boolean }) {
  const { slug, title, Demo, rows, bg, at, play } = tile;
  const box = useRef<HTMLLIElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [yours, setYours] = useState(false);

  useEffect(() => {
    const load = new IntersectionObserver(([e]) => setNear(e!.isIntersecting), { rootMargin: "700px 0px" });
    const run = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.45 });
    load.observe(box.current!);
    run.observe(box.current!);
    // The wheel always scrolls the page, whatever is under the pointer.
    const el = box.current!;
    const pass = (e: WheelEvent) => e.stopPropagation();
    el.addEventListener("wheel", pass, { capture: true, passive: true });
    return () => { load.disconnect(); run.disconnect(); el.removeEventListener("wheel", pass, { capture: true }); };
  }, []);

  // It plays while nobody is using it, and is yours the moment you point at it.
  useEffect(() => {
    if (!play || !playing || !seen || yours) return;
    const list = "keys" in play ? play.keys : play.click;
    let i = 0;
    let t = 0;
    const step = () => {
      t = window.setTimeout(step, play.every ?? 1200);
      const el = box.current?.querySelector<HTMLElement>("on" in play ? play.on : list[i % list.length]!);
      const now = list[i++ % list.length]!;
      if (!el) return;
      // Nothing it does by itself should be read out.
      box.current?.querySelectorAll("[role=status],[aria-live]").forEach((n) => n.setAttribute("aria-live", "off"));
      if ("on" in play) el.dispatchEvent(new KeyboardEvent("keydown", { key: now, bubbles: true, cancelable: true }));
      else el.click();
    };
    t = window.setTimeout(step, 700 + lag * 260);
    return () => clearTimeout(t);
  }, [play, playing, seen, yours, lag]);

  const ink = dark(bg) ? "text-white" : "text-black";
  return (
    <li
      ref={box}
      data-tile={slug}
      onPointerEnter={() => setYours(true)}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setYours(false); }}
      onFocus={() => setYours(true)}
      onBlur={() => setYours(false)}
      className={`relative isolate flex flex-col overflow-hidden rounded-[22px] ring-1 ring-white/10 [contain:paint] ${ink} ${extra ? "max-sm:hidden" : ""}`}
      style={{ gridRow: `span ${rows}`, background: bg, "--tile": `${rows * 32 - 60}px` } as CSSProperties}
    >
      <div className="no-scrollbar min-h-0 flex-1 overflow-hidden [&_.phz-view]:overflow-hidden!">
        {near ? <DemoTile value={at}><Demo /></DemoTile> : null}
      </div>
      <Link href={`/components/${slug}/`} className="group flex h-12 shrink-0 items-center justify-between px-5 text-[15px] font-semibold tracking-[-0.01em]">
        {title}
        <span className="underline-offset-4 opacity-0 transition-opacity group-hover:underline group-hover:opacity-100 group-focus-visible:opacity-100">Open</span>
      </Link>
    </li>
  );
}

/* A wall of real components, running. Not pictures and not videos: every one of them can be used. */
export function LiveWall({ total }: { total: number }) {
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, []);
  return (
    <>
      <ul className="mt-12 grid auto-rows-[20px] gap-3 [grid-auto-flow:dense] sm:grid-cols-2 xl:grid-cols-3">
        {TILES.map((t, i) => <TileBox key={t.slug} tile={t} playing={playing} lag={i % 5} extra={i > 8} />)}
      </ul>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Link href="/components/" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-black hover:bg-neutral-300">See all {total}</Link>
        <button type="button" onClick={() => setPlaying(!playing)} className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 font-semibold hover:bg-white/10">{playing ? "Pause the wall" : "Play the wall"}</button>
      </div>
    </>
  );
}
