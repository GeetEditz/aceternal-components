/*
  Little films: what a demo does by itself while somebody points at its name.
  Each gets the demo's page and a wait() that never comes back once the film is stopped.
*/
type Reel = (doc: Document, wait: (ms: number) => Promise<void>) => Promise<void>;

/** Writes into a field the way a person would, as far as React can tell. */
function put(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  const w = el.ownerDocument.defaultView as (Window & typeof globalThis) | null;
  if (!w) return;
  const proto = el.tagName === "TEXTAREA" ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, text);
  el.dispatchEvent(new w.InputEvent("input", { bubbles: true }));
}

/** A mouse that comes over something, or leaves it. */
const mouse = (el: Element | null | undefined, type: "pointerover" | "pointerout") => el?.dispatchEvent(new (el.ownerDocument.defaultView as Window & typeof globalThis).PointerEvent(type, { bubbles: true, pointerType: "mouse" }));
const press = (el: Element | null | undefined, key: string) => el?.dispatchEvent(new (el.ownerDocument.defaultView as Window & typeof globalThis).KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

const REELS: Record<string, Reel> = {
  touchdown: async (doc, wait) => {
    // it plays by itself
    for (;;) await wait(60000);
  },
  inkwell: async (doc, wait) => {
    const click = (q: string, n = 0) => doc.querySelectorAll<HTMLElement>(q)[n]?.click();
    const field = () => doc.querySelector<HTMLInputElement>(".ink input");
    const type = (text: string) => {
      const el = field(), view = doc.defaultView as (Window & typeof globalThis) | null;
      if (!el || !view) return;
      Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, "value")?.set?.call(el, text);
      el.dispatchEvent(new view.Event("input", { bubbles: true }));
    };
    for (;;) {
      await wait(900); press(field(), "ArrowDown");
      await wait(1500); type("r"); await wait(200); type("ra");
      await wait(1400); click(".ink-go");
      await wait(1500); type("");
      await wait(1500); press(field(), "Escape");
    }
  },
  drip: async (doc, wait) => {
    const click = (q: string, n = 0) => doc.querySelectorAll<HTMLElement>(q)[n]?.click();
    for (;;) { await wait(900); click(".drp-t"); await wait(2200); click(".drp-x"); }
  },
  meld: async (doc, wait) => {
    const click = (q: string, n = 0) => doc.querySelectorAll<HTMLElement>(q)[n]?.click();
    for (;;) { await wait(1100); click(".mld [aria-selected=false]"); }
  },
  runway: async (doc, wait) => {
    const click = (q: string, n = 0) => doc.querySelectorAll<HTMLElement>(q)[n]?.click();
    for (;;) {
      await wait(1300); click(".rnw-b[aria-expanded=false]");
      await wait(2000); click(".rnw-k[aria-checked=false]");
      await wait(1300); click(".rnw-q [data-f]");
      await wait(2600); click(".rnw-b[aria-expanded=true]");
      await wait(900); click(".rnw-f button");
      await wait(1500);
    }
  },
  ditto: async (doc, wait) => {
    const go = (el: Element | undefined, type: string) => { if (!el) return; const r = el.getBoundingClientRect(); el.dispatchEvent(new (el.ownerDocument.defaultView as Window & typeof globalThis).PointerEvent(type, { bubbles: true, pointerType: "mouse", clientX: r.left + r.width * 0.8, clientY: r.top + r.height * 0.7 })); };
    for (;;) for (const n of [0, 1, 2, 3]) {
      const el = doc.querySelectorAll<HTMLElement>(".dto-b")[n];
      go(el, "pointerover"); await wait(900); el?.click(); await wait(1900); go(el, "pointerout"); await wait(350);
    }
  },
  reach: async (doc, wait) => {
    const click = (q: string, n = 0) => doc.querySelectorAll<HTMLElement>(q)[n]?.click();
    for (;;) {
      await wait(1300); click(".rch-o .rch-x");
      await wait(1900); click(".rch-l li button", 3);
      await wait(1700); click(".rch-l li button", 7);
      await wait(1700); click(".rch-l li button", 0);
      await wait(1300); click(".rch-o .rch-x");
    }
  },
  huddle: async (doc, wait) => {
    const click = (q: string, n = 0) => doc.querySelectorAll<HTMLElement>(q)[n]?.click();
    for (;;) {
      await wait(900); click(".hud-k[aria-expanded=false]");
      await wait(1500); click(".hud-r[aria-expanded=false]", 1);
      await wait(2000); click(".hud-r[aria-expanded=false]", 0);
      await wait(2200); click(".hud-k[aria-expanded=true]");
    }
  },
  scratch: async (doc, wait) => {
    for (;;) { await wait(700); doc.querySelector<HTMLElement>(".scr-f")?.click(); await wait(3600); doc.querySelector<HTMLElement>(".again")?.click(); }
  },
  swatches: async (doc, wait) => {
    for (;;) {
      for (const n of [17, 8, 36, 27]) { await wait(1100); doc.querySelectorAll<HTMLElement>(".swt-s button")[n]?.click(); }
      await wait(1100); doc.querySelector<HTMLElement>(".swt-r")?.click(); await wait(1100); doc.querySelector<HTMLElement>(".swt-r")?.click();
    }
  },
  daystack: async (doc, wait) => {
    const at = (name: string) => doc.querySelector<HTMLElement>(`.dst-e[aria-label^="${name}"]`);
    const go = async (name: string, ways: string) => { for (const w of ways) { press(at(name), { l: "ArrowLeft", r: "ArrowRight", u: "ArrowUp", d: "ArrowDown" }[w]!); await wait(360); } };
    for (;;) {
      await wait(700); await go("Email", "ldd"); await go("Tea", "lllu"); await go("Tea", "u");
      await wait(500); at("Tea")?.click(); await wait(1700); at("Tea")?.click(); await wait(700);
      await go("Tea", "ddrrr"); await go("Email", "uur"); await wait(600);
    }
  },
  recto: async (doc, wait) => {
    for (;;) { await wait(900); doc.querySelector<HTMLElement>(".rct-c")?.click(); await wait(2400); }
  },
  vellum: async (doc, wait) => {
    for (;;) { await wait(600); doc.querySelector<HTMLElement>(".vlm-o")?.click(); await wait(6000); doc.querySelector<HTMLElement>(".vlm-x")?.click(); await wait(4400); }
  },
  alloy: async (doc, wait) => {
    for (;;) { await wait(1000); press(doc.querySelector(".aly"), "Enter"); }
  },
  zipup: async (doc, wait) => {
    for (;;) { await wait(700); doc.querySelector<HTMLElement>(".zpu-k")?.click(); await wait(4700); doc.querySelector<HTMLElement>(".zpu-k")?.click(); await wait(1900); }
  },
  handover: async (doc, wait) => {
    const pull = async (key: string, n: number) => { for (let i = 0; i < n; i++) { press(doc.querySelector(".hdo-g"), key); await wait(380); } };
    for (;;) { await wait(600); await pull("ArrowLeft", 2); await wait(700); await pull("ArrowRight", 4); await wait(700); await pull("ArrowLeft", 2); }
  },
  platform: async (doc, wait) => {
    const click = (q: string) => doc.querySelector<HTMLElement>(q)?.click();
    for (;;) {
      await wait(800); click(".plf-g[aria-expanded=false]");
      await wait(1100); click(".plf-e[aria-checked=false]");
      await wait(3400); click(".plf-e[aria-checked=false]");
      await wait(3000); click(".plf-g[aria-expanded=true]");
      await wait(900);
    }
  },
  treeline: async (doc, wait) => {
    const win = doc.defaultView!;
    if (!win.frameElement?.hasAttribute("data-film")) return; // elsewhere long pages are scrolled already
    for (;;) {
      await wait(900);
      const far = win.innerHeight * 1.25;
      for (let i = 1; i <= 75; i++) { const t = i / 75; win.scrollTo(0, far * t * t * (3 - 2 * t)); await wait(33); }
      await wait(1200);
      for (let i = 1; i <= 45; i++) { const t = i / 45; win.scrollTo(0, far * (1 - t * t * (3 - 2 * t))); await wait(33); }
    }
  },
  newfolder: async (doc, wait) => {
    for (const name of ["Night trains", "By the lake"]) {
      await wait(1000);
      const all = doc.querySelectorAll<HTMLButtonElement>(".nfo-n"); all[all.length - 1]?.click();
      await wait(700);
      for (let i = 1; i <= name.length; i++) { const el = doc.querySelector<HTMLInputElement>(".nfo input"); if (el) put(el, name.slice(0, i)); await wait(55); }
      await wait(350);
      doc.querySelector<HTMLFormElement>(".nfo form")?.requestSubmit();
      await wait(3600);
    }
  },
  admit: async (doc, wait) => {
    for (;;) { await wait(900); press(doc.querySelector(".adm-t"), "Enter"); await wait(1100); }
  },
  pebbles: async (doc, wait) => {
    const field = () => doc.querySelector<HTMLInputElement>(".pbb-q");
    for (;;) for (const word of ["lemon", "egg", "soup"]) {
      await wait(900);
      for (let i = 1; i <= word.length; i++) { const el = field(); if (el) put(el, word.slice(0, i)); await wait(130); }
      await wait(1500);
      const el = field(); if (el) put(el, "");
      await wait(500);
      for (const way of ["ArrowRight", "ArrowUp"]) { press(doc.querySelector(".pbb canvas"), way); await wait(800); }
    }
  },
  pane: async (doc, wait) => {
    const light = (n: number) => doc.querySelectorAll<HTMLButtonElement>(".pnw-k button")[n]?.click();
    for (;;) {
      await wait(800);
      for (const n of [1, 1, 2, 2]) { light(n); await wait(1250); }
      light(0); await wait(900); doc.querySelector<HTMLButtonElement>("[data-again]")?.click(); await wait(500);
    }
  },
  daykeys: async (doc, wait) => {
    for (;;) for (const way of ["ArrowRight", "ArrowLeft"]) {
      for (let i = 0; i < 3; i++) { press(doc.querySelector(".dyk"), way); await wait(i === 2 ? 900 : 420); }
      doc.querySelector<HTMLButtonElement>(".dyk [data-at]")?.click(); await wait(900);
    }
  },
  savedate: async (doc, wait) => {
    for (;;) { await wait(900); doc.querySelector<HTMLButtonElement>(".svd")?.click(); await wait(1300); }
  },
  tearoff: async (doc, wait) => {
    for (;;) { await wait(700); press(doc.querySelector(".tof-b"), "ArrowRight"); await wait(1000); }
  },
  sleeve: async (doc, wait) => {
    for (;;) { await wait(600); press(doc.querySelector(".slv-b"), "Enter"); await wait(3000); press(doc.querySelector(".slv-b"), "Enter"); await wait(900); }
  },
  choice: async (doc, wait) => {
    for (;;) for (const way of ["ArrowDown", "ArrowUp"]) {
      const el = doc.querySelectorAll(".chc")[1];
      await wait(700); press(el, "Enter"); await wait(650);
      for (let i = 0; i < 2; i++) { press(el, way); await wait(320); }
      press(el, "Enter"); await wait(500);
    }
  },
  hint: async (doc, wait) => {
    for (;;) for (const n of [0, 2, 5, 7, 5, 4, 1]) { const el = doc.querySelectorAll(".hnt button")[n]; mouse(el, "pointerover"); await wait(900); }
  },
  copylink: async (doc, wait) => {
    for (;;) { await wait(700); doc.querySelector<HTMLButtonElement>(".cpl")?.click(); await wait(3100); }
  },
  crumbs: async (doc, wait) => {
    for (;;) {
      for (const n of [1, 2, 4]) { mouse(doc.querySelectorAll(".crb li")[n], "pointerover"); await wait(1000); }
      doc.querySelectorAll<HTMLButtonElement>(".crb button")[3]?.click(); await wait(1100);
      for (let i = 0; i < 2; i++) { doc.querySelector<HTMLButtonElement>(".crd")?.click(); await wait(900); }
    }
  },
  peek: async (doc, wait) => {
    const at = (el: Element, type: string) => { const r = el.getClientRects()[0]!; el.dispatchEvent(new doc.defaultView!.PointerEvent(type, { bubbles: true, pointerType: "mouse", clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); };
    for (;;) for (const n of [1, 3, 0]) {
      await wait(700);
      const el = doc.querySelectorAll(".pek")[n];
      if (!el) continue;
      at(el, "pointerover"); await wait(n === 3 ? 1900 : 3400); at(el, "pointerout"); await wait(500);
    }
  },
  bifold: async (doc, wait) => {
    for (;;) { await wait(900); doc.querySelector<HTMLButtonElement>(".bif-k")?.click(); await wait(1900); }
  },
  linenav: async (doc, wait) => {
    for (;;) for (const n of [4, 7, 8, 5, 1, 0, 2]) { await wait(900); doc.querySelectorAll<HTMLAnchorElement>(".lnn a")[n]?.click(); }
  },
  codemap: async (doc, wait) => {
    // From above, then close to one agent, then the next.
    for (let n = 1; ; n++) for (const ms of [3200, 1500]) { doc.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")[n % 3]?.click(); await wait(ms); }
  },
  nudge: async (doc, wait) => {
    const w = doc.defaultView as (Window & typeof globalThis) | null;
    if (!w) return;
    for (let t = 0; ; t += 0.045) {
      const b = doc.querySelector(".ndg")?.getBoundingClientRect();
      if (!b) return;
      // Long strokes over the word, now and then a rest.
      if (Math.sin(t * 0.5) < 0.82) w.dispatchEvent(new w.PointerEvent("pointermove", { clientX: b.left + b.width * (0.5 + 0.44 * Math.sin(t)), clientY: b.top + b.height * (0.5 + 0.3 * Math.sin(t * 2.3)) }));
      await wait(16);
    }
  },
  prints: async (doc, wait) => {
    for (;;) {
      await wait(1500);
      doc.querySelector(".pri")?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    }
  },
  amount: async (doc, wait) => {
    const press = (k: string) => doc.querySelector(".amt")?.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    for (;;) {
      for (const sum of ["1250", "86.4", "3999"]) {
        for (let n = 0; n < 7; n++) { press("Backspace"); await wait(70); }
        for (const k of sum) { press(k); await wait(230); }
        await wait(1500);
      }
    }
  },
  sleepstages: async (doc, wait) => {
    for (;;) for (const i of [1, 0]) { await wait(i ? 1200 : 2600); doc.querySelectorAll<HTMLButtonElement>(".slp-w button")[i]?.click(); }
  },
  stampcard: async (doc, wait) => {
    for (;;) {
      await wait(620);
      const next = doc.querySelector<HTMLButtonElement>(".stc-1:not([inert]) .stc-o:not([disabled])");
      if (next) { next.click(); continue; }
      await wait(2400);
      doc.querySelector<HTMLButtonElement>(".stc-b")?.click();
      await wait(900);
    }
  },
  minimap: async (doc, wait) => {
    const view = doc.querySelector<HTMLElement>("[role=region]");
    if (!view) return;
    for (let y = view.scrollTop, way = 1; ; ) {
      await wait(16);
      const max = view.scrollHeight - view.clientHeight;
      y = Math.max(0, Math.min(max, y + way * 3.2));
      view.scrollTop = y;
      if (y >= max || y <= 0) { way = y <= 0 ? 1 : -1; await wait(700); }
    }
  },
  typetest: async (doc, wait) => {
    for (;;) {
      const field = doc.querySelector("input");
      if (!field) return;
      field.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      const text = (field.getAttribute("aria-label") ?? "").replace(/^Type this: /, "");
      for (let n = 1; n <= text.length; n++) { put(field, text.slice(0, n)); await wait(/\s/.test(text[n - 1]!) ? 105 : 50 + ((n * 37) % 45)); }
      await wait(2600);
      doc.querySelector<HTMLButtonElement>("button")?.click();
      await wait(700);
    }
  },
  exchange: async (doc, wait) => {
    for (;;) {
      for (const sum of ["2500", "480", "1000"]) {
        const field = doc.querySelector("input");
        if (!field) return;
        for (let n = 1; n <= sum.length; n++) { put(field, sum.slice(0, n)); await wait(190); }
        await wait(1100);
        doc.querySelector<HTMLButtonElement>("button[aria-label]")?.click();
        await wait(1500);
      }
    }
  },
  sums: async (doc, wait) => {
    const field = doc.querySelector("textarea");
    if (!field) return;
    const all = field.value;
    const from = all.split("\n").slice(0, 3).join("\n").length; // never an empty page
    for (;;) {
      for (let n = from; n <= all.length; n++) { put(field, all.slice(0, n)); await wait(all[n - 1] === "\n" ? 260 : 42); }
      await wait(2400);
    }
  },
};

/** How large a demo is shown, so that small ones fill the frame too. */
export const ZOOM: Record<string, number> = { touchdown: 1.05, inkwell: 0.95, drip: 1.05, meld: 1.5, runway: 0.86, ditto: 0.72, reach: 0.68, huddle: 1.05, scratch: 0.86, swatches: 0.8, daystack: 0.66, recto: 0.72, vellum: 0.62, alloy: 1.5, zipup: 1.2, handover: 0.95, platform: 0.9, treeline: 0.5, newfolder: 0.85, admit: 0.82, pebbles: 0.8, pane: 0.8, daykeys: 1.05, savedate: 1.15, tearoff: 0.8, sleeve: 0.95, choice: 0.95, hint: 1.15, copylink: 1.25, crumbs: 0.86, peek: 0.8, bifold: 0.86, textswap: 0.8, linenav: 1.45, codemap: 0.72, nudge: 0.9, prints: 0.8, amount: 0.8, sleepstages: 0.8, stampcard: 1.05, swell: 1.05, pocket: 0.92, compass: 1, exchange: 0.86, sums: 0.95, typetest: 0.76 };

/** Starts the film of a demo, and gives back what stops it. */
export function film(slug: string, doc: Document) {
  const reel = REELS[slug];
  let t = 0;
  let on = true;
  const wait = (ms: number) => new Promise<void>((next) => { t = window.setTimeout(() => { if (on) next(); }, ms); });
  if (reel) void wait(250).then(() => reel(doc, wait));
  return () => { on = false; clearTimeout(t); };
}
