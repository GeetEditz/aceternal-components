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

const REELS: Record<string, Reel> = {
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
export const ZOOM: Record<string, number> = { swell: 1.05, pocket: 0.92, compass: 1, exchange: 0.86, sums: 0.95, typetest: 0.76 };

/** Starts the film of a demo, and gives back what stops it. */
export function film(slug: string, doc: Document) {
  const reel = REELS[slug];
  let t = 0;
  let on = true;
  const wait = (ms: number) => new Promise<void>((next) => { t = window.setTimeout(() => { if (on) next(); }, ms); });
  if (reel) void wait(250).then(() => reel(doc, wait));
  return () => { on = false; clearTimeout(t); };
}
