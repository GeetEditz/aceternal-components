"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, type RefObject } from "react";

import { BrowseButton } from "@/components/browse-button";
import { GitHubIcon } from "@/components/icons";
import { REPO } from "@/lib/site";
import { DemoTile } from "@/lib/demo-tile";

/** How a tile plays by itself: keys sent to a part of it, buttons pressed in turn, or a pointer swept across. */
type Play = { on: string; keys: string[]; every?: number } | { click: string[]; every?: number } | { sweep: string; every?: number };
type Tile = { slug: string; title: string; Demo: ComponentType; rows: number; bg: string; at: { variant?: string; pad?: string }; play?: Play };

const TILES: Tile[] = [
  { slug: "pebbles", title: "Pebbles", Demo: dynamic(() => import("@/app/demos/pebbles/demo").then((m) => m.PebblesDemo), { ssr: false }), rows: 16, bg: "#0c0c0e", at: { pad: "0" }, play: { on: ".pbb canvas", keys: ["ArrowRight", "ArrowUp", "Enter", "", "Escape", "ArrowLeft", "ArrowDown", "Enter", "", "Escape"], every: 1500 } },
  { slug: "ditto", title: "Ditto", Demo: dynamic(() => import("@/app/demos/ditto/demo").then((m) => m.DittoDemo), { ssr: false }), rows: 12, bg: "#ffffff", at: { variant: "one", pad: "4px 18px 0" }, play: { click: [".dto-b"], every: 3800 } },
  { slug: "huddle", title: "Huddle", Demo: dynamic(() => import("@/app/demos/huddle/demo").then((m) => m.HuddleDemo), { ssr: false }), rows: 14, bg: "#f3f3f3", at: { pad: "18px 12px 0" }, play: { click: [".hud-k[aria-expanded=false]", ".hud-r:nth-of-type(2)", ".hud-r:nth-of-type(1)", ".hud-k"], every: 2200 } },
  { slug: "drip", title: "Drip", Demo: dynamic(() => import("@/app/demos/drip/demo").then((m) => m.DripDemo), { ssr: false }), rows: 13, bg: "#f8f7f3", at: { pad: "18px 12px 0" }, play: { click: [".drp-t", ".drp-x"], every: 2400 } },
  { slug: "touchdown", title: "Touchdown", Demo: dynamic(() => import("@/app/demos/touchdown/demo").then((m) => m.TouchdownDemo), { ssr: false }), rows: 10, bg: "#0d0d0d", at: { pad: "14px 12px 0" } },
  { slug: "platform", title: "Platform", Demo: dynamic(() => import("@/app/demos/platform/demo").then((m) => m.PlatformDemo), { ssr: false }), rows: 13, bg: "#f7f7f6", at: { pad: "20px 14px 0" }, play: { click: [".plf-g[aria-expanded=false]", ".plf-e[aria-checked=false]"], every: 3600 } },
  { slug: "runway", title: "Runway", Demo: dynamic(() => import("@/app/demos/runway/demo").then((m) => m.RunwayDemo), { ssr: false }), rows: 13, bg: "#fbfbfb", at: { pad: "16px 12px 0" } },
  { slug: "thermostat", title: "Thermostat", Demo: dynamic(() => import("@/app/demos/thermostat/demo").then((m) => m.ThermostatDemo), { ssr: false }), rows: 15, bg: "#e4e4e9", at: {}, play: { on: "[role=slider]", keys: ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp"] } },
  { slug: "meld", title: "Meld", Demo: dynamic(() => import("@/app/demos/meld/demo").then((m) => m.MeldDemo), { ssr: false }), rows: 5, bg: "#f8f7f3", at: { pad: "22px 14px 0" }, play: { click: [".mld [aria-selected=false]"], every: 1700 } },
  { slug: "handover", title: "Handover", Demo: dynamic(() => import("@/app/demos/handover/demo").then((m) => m.HandoverDemo), { ssr: false }), rows: 10, bg: "#ffffff", at: { pad: "20px 14px 0" }, play: { on: ".hdo-g", keys: ["ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight"], every: 900 } },
  { slug: "tearoff", title: "Tearoff", Demo: dynamic(() => import("@/app/demos/tearoff/demo").then((m) => m.TearoffDemo), { ssr: false }), rows: 15, bg: "#e6e4dd", at: { pad: "26px 52px 0" }, play: { on: ".tof-b", keys: ["ArrowRight"], every: 2200 } },
  { slug: "inkwell", title: "Inkwell", Demo: dynamic(() => import("@/app/demos/inkwell/demo").then((m) => m.InkwellDemo), { ssr: false }), rows: 13, bg: "#f8f7f3", at: { pad: "18px 12px 0" }, play: { on: ".ink input", keys: ["ArrowDown", "ArrowDown", "ArrowDown", "", "Escape", ""], every: 1100 } },
  { slug: "zipup", title: "Zipup", Demo: dynamic(() => import("@/app/demos/zipup/demo").then((m) => m.ZipupDemo), { ssr: false }), rows: 9, bg: "#f6f6f7", at: { pad: "12px 10px" }, play: { click: [".zpu-k"], every: 5200 } },
  { slug: "newfolder", title: "NewFolder", Demo: dynamic(() => import("@/app/demos/newfolder/demo").then((m) => m.NewFolderDemo), { ssr: false }), rows: 18, bg: "#ffffff", at: { pad: "18px 24px 0" }, play: { click: [".nfo-n", ".nfo form button[type=button]"], every: 1700 } },
  { slug: "admit", title: "Admit", Demo: dynamic(() => import("@/app/demos/admit/demo").then((m) => m.AdmitDemo), { ssr: false }), rows: 17, bg: "#eef0ec", at: { pad: "22px 24px" }, play: { on: ".adm-t", keys: ["Enter"], every: 2100 } },
  { slug: "alloy", title: "Alloy", Demo: dynamic(() => import("@/app/demos/alloy/demo").then((m) => m.AlloyDemo), { ssr: false }), rows: 6, bg: "#ffffff", at: { pad: "20px" }, play: { on: ".aly", keys: ["Enter"], every: 1600 } },
  { slug: "lens", title: "Lens", Demo: dynamic(() => import("@/app/demos/lens/demo").then((m) => m.LensDemo), { ssr: false }), rows: 20, bg: "#ffb21a", at: {}, play: { click: [".lns-r button:nth-child(3)", ".lns-r button:nth-child(4)", ".lns-s", ".lns-r button:nth-child(2)"], every: 1900 } },
  { slug: "vellum", title: "Vellum", Demo: dynamic(() => import("@/app/demos/vellum/demo").then((m) => m.VellumDemo), { ssr: false }), rows: 17, bg: "#1b1d1a", at: { pad: "12px 18px" }, play: { click: [".vlm-o", ".vlm-x"], every: 5600 } },
  { slug: "prints", title: "Prints", Demo: dynamic(() => import("@/app/demos/prints/demo").then((m) => m.PrintsDemo), { ssr: false }), rows: 15, bg: "#000000", at: { pad: "0" }, play: { on: ".pri", keys: ["ArrowRight"], every: 1900 } },
  { slug: "daykeys", title: "DayKeys", Demo: dynamic(() => import("@/app/demos/daykeys/demo").then((m) => m.DayKeysDemo), { ssr: false }), rows: 10, bg: "#f5f5f5", at: { pad: "20px 0 0" }, play: { on: ".dyk", keys: ["ArrowRight", "ArrowRight", "ArrowDown", "ArrowLeft", "ArrowLeft", "ArrowUp"], every: 1000 } },
  { slug: "recto", title: "Recto", Demo: dynamic(() => import("@/app/demos/recto/demo").then((m) => m.RectoDemo), { ssr: false }), rows: 16, bg: "#ffffff", at: { pad: "0" }, play: { click: [".rct-c"], every: 2800 } },
  { slug: "codemap", title: "CodeMap", Demo: dynamic(() => import("@/app/demos/codemap/demo").then((m) => m.CodeMapDemo), { ssr: false }), rows: 15, bg: "#0c0c0e", at: { variant: "dark", pad: "0" }, play: { click: ["button[aria-pressed]:nth-of-type(1)", "button[aria-pressed]:nth-of-type(1)", "button[aria-pressed]:nth-of-type(2)", "button[aria-pressed]:nth-of-type(2)"], every: 3400 } },
  { slug: "swatches", title: "Swatches", Demo: dynamic(() => import("@/app/demos/swatches/demo").then((m) => m.SwatchesDemo), { ssr: false }), rows: 11, bg: "#f1f1ef", at: { variant: "tile", pad: "14px 8px 0" }, play: { click: [".swt-s:nth-child(4) button:nth-of-type(3)", ".swt-s:nth-child(2) button:nth-of-type(2)", ".swt-s:nth-child(8) button:nth-of-type(3)", ".swt-s:nth-child(7) button:nth-of-type(4)"], every: 1700 } },
  { slug: "sleeve", title: "Sleeve", Demo: dynamic(() => import("@/app/demos/sleeve/demo").then((m) => m.SleeveDemo), { ssr: false }), rows: 10, bg: "#dfe3e0", at: { pad: "26px 24px" }, play: { on: ".slv-b", keys: ["Enter", "", "Enter"], every: 1700 } },
  { slug: "scratch", title: "Scratch", Demo: dynamic(() => import("@/app/demos/scratch/demo").then((m) => m.ScratchDemo), { ssr: false }), rows: 17, bg: "#ff4f2e", at: { pad: "20px 18px 0" }, play: { click: [".scr-f", ".again"], every: 3600 } },
  { slug: "photozoom", title: "PhotoZoom", Demo: dynamic(() => import("@/app/demos/photozoom/demo").then((m) => m.PhotoZoomDemo), { ssr: false }), rows: 15, bg: "#ffffff", at: { pad: "0" }, play: { click: [".phz-bar button:nth-child(1)", ".phz-bar button:nth-child(3)", ".phz-bar button:nth-child(4)", ".phz-bar button:nth-child(2)"], every: 2600 } },
  { slug: "nudge", title: "Nudge", Demo: dynamic(() => import("@/app/demos/nudge/demo").then((m) => m.NudgeDemo), { ssr: false }), rows: 7, bg: "#ebebeb", at: {}, play: { sweep: ".ndg", every: 2300 } },
  { slug: "bifold", title: "Bifold", Demo: dynamic(() => import("@/app/demos/bifold/demo").then((m) => m.BifoldDemo), { ssr: false }), rows: 11, bg: "#dcdcd8", at: { pad: "14px" }, play: { click: [".bif-k"], every: 2400 } },
  { slug: "savedate", title: "SaveDate", Demo: dynamic(() => import("@/app/demos/savedate/demo").then((m) => m.SaveDateDemo), { ssr: false }), rows: 7, bg: "#f5f5f5", at: { pad: "20px 10px" }, play: { click: [".svd"], every: 2000 } },
  { slug: "moodslider", title: "MoodSlider", Demo: dynamic(() => import("@/app/demos/moodslider/demo").then((m) => m.MoodSliderDemo), { ssr: false }), rows: 13, bg: "#7a2bd0", at: {}, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight"], every: 420 } },
  { slug: "linenav", title: "LineNav", Demo: dynamic(() => import("@/app/demos/linenav/demo").then((m) => m.LineNavDemo), { ssr: false }), rows: 12, bg: "#ffffff", at: { pad: "22px 40px" }, play: { click: ["li:nth-child(5) a", "li:nth-child(8) a", "li:nth-child(6) a", "li:nth-child(2) a", "li:nth-child(3) a"], every: 1100 } },
  { slug: "choice", title: "Choice", Demo: dynamic(() => import("@/app/demos/choice/demo").then((m) => m.ChoiceDemo), { ssr: false }), rows: 12, bg: "#f1efea", at: { pad: "22px 24px" } },
  { slug: "overpass", title: "Overpass", Demo: dynamic(() => import("@/app/demos/overpass/demo").then((m) => m.OverpassDemo), { ssr: false }), rows: 8, bg: "#f6ebdf", at: {} },
  { slug: "shelf", title: "Shelf", Demo: dynamic(() => import("@/app/demos/shelf/demo").then((m) => m.ShelfDemo), { ssr: false }), rows: 18, bg: "#ffffff", at: {}, play: { click: [".shf-hit"], every: 2200 } },
  { slug: "amount", title: "Amount", Demo: dynamic(() => import("@/app/demos/amount/demo").then((m) => m.AmountDemo), { ssr: false }), rows: 22, bg: "#d6f5e3", at: {}, play: { on: ".amt", keys: ["Backspace", "Backspace", "Backspace", "Backspace", "1", "2", "5", "0", "", "", "Backspace", "Backspace", "Backspace", "Backspace", "8", "6", ".", "4", "", ""], every: 340 } },
  { slug: "coverflow", title: "CoverFlow", Demo: dynamic(() => import("@/app/demos/coverflow/demo").then((m) => m.CoverFlowDemo), { ssr: false }), rows: 14, bg: "#ffffff", at: {}, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft"], every: 1300 } },
  { slug: "pane", title: "Pane", Demo: dynamic(() => import("@/app/demos/pane/demo").then((m) => m.PaneDemo), { ssr: false }), rows: 13, bg: "#eef0f2", at: { pad: "14px" }, play: { click: [".pnw-k button:nth-of-type(2)", ".pnw-k button:nth-of-type(2)", ".pnw-k button:nth-of-type(3)", ".pnw-k button:nth-of-type(3)"], every: 1800 } },
  { slug: "wallet", title: "Wallet", Demo: dynamic(() => import("@/app/demos/wallet/demo").then((m) => m.WalletDemo), { ssr: false }), rows: 15, bg: "#f4f4f5", at: {}, play: { click: ["[role=radio][aria-checked=true]", "[role=radio]:nth-of-type(2)", "[role=radio][aria-checked=true]", "[role=radio]:nth-of-type(3)", "[role=radio][aria-checked=true]", "[role=radio]:nth-of-type(1)"], every: 1500 } },
  { slug: "textswap", title: "TextSwap", Demo: dynamic(() => import("@/app/demos/textswap/demo").then((m) => m.TextSwapDemo), { ssr: false }), rows: 7, bg: "#ffffff", at: {} },
  { slug: "equalizer", title: "Equalizer", Demo: dynamic(() => import("@/app/demos/equalizer/demo").then((m) => m.EqualizerDemo), { ssr: false }), rows: 16, bg: "#ffffff", at: {}, play: { click: ["button:nth-of-type(2)", "button:nth-of-type(3)"], every: 1700 } },
  { slug: "stampcard", title: "StampCard", Demo: dynamic(() => import("@/app/demos/stampcard/demo").then((m) => m.StampCardDemo), { ssr: false }), rows: 10, bg: "#2f7a4f", at: {}, play: { click: [".stc-1:not([inert]) .stc-o:not([disabled])", ".stc-1:not([inert]) .stc-o:not([disabled])", ".stc-2:not([inert]) .stc-b"], every: 1000 } },
  { slug: "trivision", title: "Trivision", Demo: dynamic(() => import("@/app/demos/trivision/demo").then((m) => m.TrivisionDemo), { ssr: false }), rows: 11, bg: "#000000", at: {} },
  { slug: "beatgrid", title: "BeatGrid", Demo: dynamic(() => import("@/app/demos/beatgrid/demo").then((m) => m.BeatGridDemo), { ssr: false }), rows: 20, bg: "#121214", at: { variant: "dark" } },
  { slug: "wheel", title: "Wheel", Demo: dynamic(() => import("@/app/demos/wheel/demo").then((m) => m.WheelDemo), { ssr: false }), rows: 11, bg: "#121214", at: { variant: "dark" }, play: { on: "[role=spinbutton]", keys: ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp", "ArrowUp", "ArrowUp"], every: 900 } },
  { slug: "poll", title: "Poll", Demo: dynamic(() => import("@/app/demos/poll/demo").then((m) => m.PollDemo), { ssr: false }), rows: 19, bg: "#f4f4f5", at: {}, play: { click: ["li:nth-child(2) .pll-opt", "li:nth-child(1) .pll-opt", "li:nth-child(3) .pll-opt"], every: 2400 } },
  { slug: "sleepstages", title: "SleepStages", Demo: dynamic(() => import("@/app/demos/sleepstages/demo").then((m) => m.SleepStagesDemo), { ssr: false }), rows: 22, bg: "#e6e0ff", at: {}, play: { click: [".slp-w button:nth-child(2)", ".slp-w button:nth-child(1)"], every: 3000 } },
  { slug: "honeycomb", title: "Honeycomb", Demo: dynamic(() => import("@/app/demos/honeycomb/demo").then((m) => m.HoneycombDemo), { ssr: false }), rows: 18, bg: "#121214", at: { variant: "dark" } },
  { slug: "stories", title: "Stories", Demo: dynamic(() => import("@/app/demos/stories/demo").then((m) => m.StoriesDemo), { ssr: false }), rows: 19, bg: "#ffffff", at: { pad: "22px 56px" } },
  { slug: "bedtime", title: "Bedtime", Demo: dynamic(() => import("@/app/demos/bedtime/demo").then((m) => m.BedtimeDemo), { ssr: false }), rows: 19, bg: "#121214", at: { variant: "dark" }, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft"], every: 380 } },
  { slug: "smartstack", title: "SmartStack", Demo: dynamic(() => import("@/app/demos/smartstack/demo").then((m) => m.SmartStackDemo), { ssr: false }), rows: 10, bg: "#ffd23f", at: {}, play: { click: ["button[aria-label]:not([aria-current]) ~ button", "button[aria-label]"], every: 2400 } },
  { slug: "slideconfirm", title: "SlideConfirm", Demo: dynamic(() => import("@/app/demos/slideconfirm/demo").then((m) => m.SlideConfirmDemo), { ssr: false }), rows: 8, bg: "#121214", at: { variant: "dark" }, play: { on: "[role=slider]", keys: ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowRight"], every: 700 } },
];

const dark = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11 < 140;

function TileBox({ tile, playing, lag, clip }: { tile: Tile; playing: boolean; lag: number; clip: RefObject<HTMLDivElement | null> }) {
  const { slug, title, Demo, rows, bg, at, play } = tile;
  const box = useRef<HTMLLIElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [yours, setYours] = useState(false);

  useEffect(() => {
    const el = box.current!;
    const load = new IntersectionObserver(([e]) => setNear(e!.isIntersecting), { root: clip.current, rootMargin: "500px 0px" });
    const run = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.4 });
    load.observe(el);
    run.observe(el);
    // The wheel always scrolls the page, whatever is under the pointer.
    const pass = (e: WheelEvent) => e.stopPropagation();
    el.addEventListener("wheel", pass, { capture: true, passive: true });
    return () => { load.disconnect(); run.disconnect(); el.removeEventListener("wheel", pass, { capture: true }); };
  }, [clip]);

  // A finger does not leave the way a mouse does: a tap somewhere else gives it back.
  useEffect(() => {
    if (!yours) return;
    const away = (e: PointerEvent) => { if (e.isTrusted && !box.current?.contains(e.target as Node)) setYours(false); };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [yours]);

  // It plays while nobody is using it, and is yours the moment you point at it.
  useEffect(() => {
    if (!play || !playing || !seen || yours) return;
    let i = 0;
    if ("sweep" in play) {
      let raf = 0;
      const t0 = performance.now() + lag * 260;
      const sweep = (now: number) => {
        raf = requestAnimationFrame(sweep);
        const every = play.every ?? 2000, gone = now - t0, k = (gone % every) / 700; // each stroke takes 0.7 s
        const el = box.current?.querySelector(play.sweep);
        if (gone < 0 || k > 1 || !el) return;
        const b = el.getBoundingClientRect(), x = Math.floor(gone / every) % 2 ? 1 - k : k;
        el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: b.left + b.width * x, clientY: b.top + b.height * (0.3 + 0.4 * k) }));
      };
      raf = requestAnimationFrame(sweep);
      return () => cancelAnimationFrame(raf);
    }
    const list = "keys" in play ? play.keys : play.click;
    let t = 0;
    const step = () => {
      t = window.setTimeout(step, play.every ?? 1200);
      const now = list[i++ % list.length]!;
      const el = box.current?.querySelector<HTMLElement>("on" in play ? play.on : now);
      if (!el) return;
      // Nothing it does by itself should be read out.
      box.current?.querySelectorAll("[role=status],[aria-live]").forEach((n) => n.setAttribute("aria-live", "off"));
      if ("on" in play) el.dispatchEvent(new KeyboardEvent("keydown", { key: now, bubbles: true, cancelable: true }));
      else el.click();
    };
    t = window.setTimeout(step, 700 + lag * 260);
    return () => clearTimeout(t);
  }, [play, playing, seen, yours, lag]);

  return (
    <li
      ref={box}
      data-tile={slug}
      onPointerEnter={() => setYours(true)}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setYours(false); }}
      onFocus={() => setYours(true)}
      onBlur={() => setYours(false)}
      className={`relative isolate flex shrink-0 flex-col overflow-hidden rounded-[22px] ring-1 ring-white/10 [contain:strict] ${dark(bg) ? "text-white" : "text-black"}`}
      style={{ height: rows * 32 - 12, background: bg, "--tile": `${rows * 32 - 60}px` } as CSSProperties}
    >
      <div className="no-scrollbar min-h-0 flex-1 overflow-hidden pointer-coarse:[&_*]:[touch-action:pan-y]! [&_.phz-view]:overflow-hidden!">
        {near ? <DemoTile value={at}><Demo /></DemoTile> : null}
      </div>
      <Link href={`/components/${slug}/`} className="group flex h-12 shrink-0 items-center justify-between px-5 text-[15px] font-semibold tracking-[-0.01em]">
        {title}
        <span className="underline-offset-4 opacity-0 transition-opacity group-hover:underline group-hover:opacity-100 group-focus-visible:opacity-100">Open</span>
      </Link>
    </li>
  );
}

type Lane = { y: number; v: number; way: number; held: boolean };
const SPEED = 24; // pixels a second

/** Every tile goes to the shortest lane, so that they all end at about the same height. */
function deal(n: number) {
  const lanes = Array.from({ length: n }, () => ({ h: 0, tiles: [] as Tile[] }));
  for (const t of TILES) { const l = lanes.reduce((a, b) => (b.h < a.h ? b : a)); l.tiles.push(t); l.h += t.rows; }
  return lanes.map((l) => l.tiles);
}

/*
  The first screen: real components, edge to edge, in lanes that drift past each other.
  Not pictures and not videos. A lane stops while you point at it, so that everything can be used.
*/
export function LiveHero({ total }: { total: string }) {
  const clip = useRef<HTMLDivElement>(null);
  const lanes = useRef<Lane[]>([]);
  const [count, setCount] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [here, setHere] = useState(true);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    const box = clip.current!;
    const fit = () => setCount(Math.max(1, Math.min(5, Math.floor((box.clientWidth + 4) / 330))));
    fit();
    const size = new ResizeObserver(fit);
    size.observe(box);
    const io = new IntersectionObserver(([e]) => setHere(e!.isIntersecting));
    io.observe(box);
    return () => { size.disconnect(); io.disconnect(); };
  }, []);

  const els = useCallback(() => [...(clip.current?.querySelectorAll<HTMLElement>("[data-lane]") ?? [])], []);
  const room = (el: HTMLElement) => Math.max(0, el.offsetHeight - (clip.current?.clientHeight ?? 0));

  // Neighbours start at different places and go different ways.
  useEffect(() => {
    lanes.current = els().map((el, i) => ({ y: room(el) * [0, 0.34, 0.08, 0.5, 0.2, 0.42][i]!, v: 0, way: i % 2 ? -1 : 1, held: false }));
    els().forEach((el, i) => { el.style.transform = `translateY(${-lanes.current[i]!.y}px)`; });
  }, [count, els]);

  useEffect(() => {
    if (!count || !playing || !here) return;
    const list = els();
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      list.forEach((el, i) => {
        const l = lanes.current[i];
        if (!l) return;
        const max = room(el);
        if (l.y >= max - 1) l.way = -1;
        else if (l.y <= 1) l.way = 1;
        l.v += ((l.held ? 0 : l.way * SPEED) - l.v) * Math.min(1, dt * (l.held ? 14 : 2));
        if (Math.abs(l.v) < 0.3 && l.held) return;
        l.y = Math.max(0, Math.min(max, l.y + l.v * dt));
        el.style.transform = `translateY(${-l.y.toFixed(2)}px)`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count, playing, here, els]);

  useEffect(() => {
    const away = (e: PointerEvent) => { if (e.isTrusted && e.pointerType !== "mouse") els().forEach((el, i) => { const l = lanes.current[i]; if (l && !el.contains(e.target as Node)) l.held = false; }); };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [els]);

  const hold = (i: number, held: boolean) => { const l = lanes.current[i]; if (l) l.held = held; };
  // Reached with the keyboard: bring it into view.
  const show = (i: number, target: HTMLElement) => {
    hold(i, true);
    const tile = target.closest<HTMLElement>("[data-tile]");
    const lane = els()[i];
    const l = lanes.current[i];
    if (!tile || !lane || !l || !target.matches(":focus-visible")) return;
    requestAnimationFrame(() => {
      clip.current!.scrollTop = 0;
      const top = tile.offsetTop - l.y;
      if (top < 80 || top + tile.offsetHeight > clip.current!.clientHeight) l.y = Math.max(0, Math.min(room(lane), tile.offsetTop - 80));
      lane.style.transform = `translateY(${-l.y}px)`;
    });
  };

  return (
    <section aria-label="Components, running" className="flex h-dvh min-h-[620px] flex-col">
      <div ref={clip} className="relative min-h-0 flex-1 overflow-hidden px-3">
        <div className={`flex items-start gap-3 transition-opacity duration-700 ${count ? "opacity-100" : "opacity-0"}`}>
          {count ? deal(count).map((tiles, i) => (
            <ul
              key={`${count}-${i}`}
              data-lane={i}
              onPointerEnter={() => hold(i, true)}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") hold(i, false); }}
              onFocus={(e) => show(i, e.target)}
              onBlur={() => hold(i, false)}
              className="relative flex min-w-0 flex-1 flex-col gap-3 pt-3 pb-3 will-change-transform"
            >
              {tiles.map((t, j) => <TileBox key={t.slug} tile={t} clip={clip} playing={playing && here} lag={(i * 2 + j) % 5} />)}
            </ul>
          )) : null}
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-x-10 gap-y-5 bg-black px-5 py-6 sm:px-8">
        <div>
          <h1 className="text-[clamp(1.75rem,2.5vw,2.5rem)] leading-[1.05] font-extrabold tracking-[-0.045em]">{total} React components that move.</h1>
          <p className="mt-1.5 text-[17px] leading-[1.4] text-neutral-400">These are the real ones, so go on and use them. All free, one command each.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <BrowseButton href="/components/">Browse components</BrowseButton>
          <a href={REPO} className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/25 px-5 font-semibold transition-colors hover:bg-white/10 max-sm:hidden"><GitHubIcon className="size-5" />GitHub</a>
          <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause the components" : "Let the components play"} className="grid size-12 place-items-center rounded-full border border-white/25 transition-colors hover:bg-white/10">
            <svg viewBox="0 0 20 20" className="size-5" fill="currentColor" aria-hidden>{playing ? <path d="M5 3.500h3.500v13H5zM11.500 3.500H15v13h-3.500z" /> : <path d="M6 3l11 7-11 7z" />}</svg>
          </button>
        </div>
      </div>
    </section>
  );
}
