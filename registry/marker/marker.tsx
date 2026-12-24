"use client";

/*
  Marker: lets readers mark a text. Select a few words and a small bar comes up; choose a colour and the marker runs
  over them line by line, at the pace of a hand. Self-contained: React only.
*/

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** `start` and `end` count characters in the text of the article. */
export type Mark = { id: string; start: number; end: number; color: string; note?: string };

export type MarkerProps = {
  children: ReactNode;
  defaultMarks?: Mark[];
  onChange?: (marks: Mark[]) => void;
  colors?: { name: string; value: string }[];
  /** Shows the marks as a list under the text. */
  list?: boolean;
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

type Line = { x: number; y: number; w: number; h: number; before: number };
type Bar = { x: number; y: number; under: boolean; start: number; end: number; mark?: string };
const CSS = `
.mkr{position:relative;isolation:isolate}
.mkr-ink{position:absolute;inset:0;z-index:-1;pointer-events:none}
.mkr-ink span{position:absolute;border-radius:5px 3px 6px 4px;transform-origin:0 50%;transition:background-color .25s,opacity .2s}
@keyframes mkr-run{from{transform:scaleX(0)}}
.mkr-text ::selection{background:var(--mkr-sel)}
.mkr-bar{position:absolute;z-index:10;display:flex;align-items:center;gap:2px;padding:5px;border-radius:17px;box-shadow:0 18px 40px -14px rgb(0 0 0/.5);translate:-50% 0;white-space:nowrap}
@keyframes mkr-in{from{opacity:0;transform:translateY(6px) scale(.94)}}
.mkr-bar{animation:mkr-in .26s cubic-bezier(.25,1.4,.4,1)}
.mkr-bar button{height:44px;min-width:44px;padding:0;border:0;border-radius:12px;background:none;color:inherit;font:inherit;font-size:15px;display:grid;place-items:center;cursor:pointer}
.mkr-bar button:hover{background:rgb(255 255 255/.13)}
.mkr :is(.mkr-bar,.mkr-list) :focus-visible{outline:2px solid currentColor;outline-offset:-3px}
.mkr-bar input{width:190px;height:44px;box-sizing:border-box;padding:0 12px;border:0;outline-offset:-3px;border-radius:12px;background:rgb(255 255 255/.12);color:inherit;font:inherit;font-size:16px}
.mkr-bar input::placeholder{color:inherit;opacity:.7}
.mkr-dot{width:24px;height:24px;border-radius:12px;transition:scale .25s cubic-bezier(.25,1.6,.4,1)}
.mkr-bar button:hover .mkr-dot{scale:1.16}
.mkr-list{margin:28px 0 0;padding:0;list-style:none}
.mkr-list button{display:grid;grid-template-columns:5px 1fr;gap:2px 14px;width:100%;padding:11px 0;border:0;background:none;color:inherit;font:inherit;font-size:16px;line-height:1.4;text-align:left;cursor:pointer}
@media(prefers-reduced-motion:reduce){.mkr *{animation:none!important;transition:none!important}}
`;
let count = 0;

export function Marker({ children, defaultMarks = [], onChange, colors = [{ name: "Yellow", value: "#ffe14d" }, { name: "Green", value: "#b8f0a0" }, { name: "Blue", value: "#b5d3ff" }, { name: "Pink", value: "#ffc2dc" }], list = true, ink = "#111113", paper = "#ffffff", className, style }: MarkerProps) {
  const root = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState(defaultMarks);
  const [lines, setLines] = useState<Record<string, Line[]>>({});
  const [quotes, setQuotes] = useState<Record<string, string>>({});
  const [bar, setBar] = useState<Bar | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const down = useRef(false);

  const range = (start: number, end: number) => {
    const w = document.createTreeWalker(text.current!, NodeFilter.SHOW_TEXT);
    const r = document.createRange();
    let at = 0;
    let begun = false;
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const l = n.textContent!.length;
      if (!begun && start < at + l) {
        r.setStart(n, start - at);
        begun = true;
      }
      if (begun && end <= at + l) {
        r.setEnd(n, end - at);
        return r;
      }
      at += l;
    }
    return null;
  };
  const measure = useCallback(() => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    const all: Record<string, Line[]> = {};
    const said: Record<string, string> = {};
    for (const m of marks) {
      const r = range(m.start, m.end);
      if (!r) continue;
      said[m.id] = r.toString();
      const out: Line[] = [];
      // Pieces of one line belong together, also when a word in it is bold.
      for (const c of r.getClientRects()) {
        if (c.width < 1) continue;
        const p = out[out.length - 1];
        const [x, y] = [c.left - box.left, c.top - box.top];
        if (p && Math.abs(p.y + p.h / 2 - y - c.height / 2) < c.height / 2) {
          const right = Math.max(p.x + p.w, x + c.width);
          p.x = Math.min(p.x, x);
          p.w = right - p.x;
        } else out.push({ x, y, w: c.width, h: c.height, before: p ? p.before + p.w : 0 });
      }
      all[m.id] = out;
    }
    setLines(all);
    setQuotes(said);
  }, [marks]);
  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  const put = useCallback((r: DOMRect, start: number, end: number, mark?: string) => {
    const box = root.current!.getBoundingClientRect();
    const half = Math.min(150, box.width / 2);
    const under = r.top < 76;
    setBar({ x: Math.max(half, Math.min(box.width - half, r.left + r.width / 2 - box.left)), y: under ? r.bottom - box.top + 10 : r.top - box.top - 64, under, start, end, mark });
  }, []);
  const read = useCallback(() => {
    const s = getSelection();
    const t = text.current;
    if (!s || !t || !s.rangeCount || s.isCollapsed) return setBar((b) => (b?.mark ? b : null));
    const r = s.getRangeAt(0);
    if (!t.contains(r.startContainer) || !t.contains(r.endContainer)) return;
    const pre = document.createRange();
    pre.selectNodeContents(t);
    pre.setEnd(r.startContainer, r.startOffset);
    const raw = r.toString();
    const start = pre.toString().length + raw.length - raw.trimStart().length;
    const end = start + raw.trim().length;
    if (end <= start) return;
    setNote(null);
    put(r.getClientRects()[0] ?? r.getBoundingClientRect(), start, end);
  }, [put]);
  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>;
    const change = () => {
      clearTimeout(wait);
      if (!down.current) wait = setTimeout(read, 120);
    };
    const up = () => {
      if (!down.current) return;
      down.current = false;
      wait = setTimeout(read, 10);
    };
    const press = (e: PointerEvent) => {
      if ((e.target as Element).closest?.(".mkr-bar")) return;
      down.current = e.pointerType === "mouse" && !!text.current?.contains(e.target as Node);
      setBar(null);
      setNote(null);
    };
    document.addEventListener("selectionchange", change);
    addEventListener("pointerup", up);
    addEventListener("pointerdown", press);
    return () => {
      clearTimeout(wait);
      document.removeEventListener("selectionchange", change);
      removeEventListener("pointerup", up);
      removeEventListener("pointerdown", press);
    };
  }, [read]);

  const save = (next: Mark[]) => {
    const sorted = [...next].sort((a, b) => a.start - b.start);
    setMarks(sorted);
    onChange?.(sorted);
  };
  const close = () => {
    setBar(null);
    setNote(null);
    getSelection()?.removeAllRanges();
  };
  const paint = (color: string) => {
    if (!bar) return "";
    if (bar.mark) {
      save(marks.map((m) => (m.id === bar.mark ? { ...m, color } : m)));
      return bar.mark;
    }
    const id = `m${Date.now().toString(36)}${++count}`;
    // A new mark takes the place of what it covers.
    const rest = marks.flatMap((m) => {
      if (m.end <= bar.start || m.start >= bar.end) return [m];
      const out: Mark[] = [];
      if (m.start < bar.start) out.push({ ...m, end: bar.start });
      if (m.end > bar.end) out.push({ ...m, id: out.length ? `${m.id}b${count}` : m.id, start: bar.end });
      return out;
    });
    save([...rest, { id, start: bar.start, end: bar.end, color }]);
    return id;
  };
  const edit = (m: Mark, scroll = false) => {
    const r = range(m.start, m.end);
    if (!r) return;
    if (scroll) r.startContainer.parentElement?.scrollIntoView({ block: "center", behavior: "instant" });
    setNote(null);
    put(r.getClientRects()[0]!, m.start, m.end, m.id);
  };
  const current = bar?.mark ? marks.find((m) => m.id === bar.mark) : undefined;

  return (
    <div ref={root} className={`mkr ${className ?? ""}`} onKeyDown={(e) => e.key === "Escape" && close()} style={{ color: ink, "--mkr-sel": `color-mix(in oklab, ${ink} 16%, transparent)`, ...style } as CSSProperties}>
      <div className="mkr-ink" aria-hidden>
        {marks.map((m) =>
          (lines[m.id] ?? []).map((l, i) => (
            // The same speed on every line: each one starts when the line above is done.
            <span key={`${m.id}${i}`} style={{ left: l.x - 3, top: l.y + l.h * 0.06, width: l.w + 6, height: l.h * 0.9, background: m.color, animation: `mkr-run ${Math.max(0.1, l.w / 1300)}s ${l.before / 1300}s cubic-bezier(.3,.2,.4,1) backwards`, opacity: current && current.id !== m.id ? 0.45 : 1 }} />
          )),
        )}
      </div>
      <div
        ref={text}
        className="mkr-text"
        onClick={(e) => {
          const s = getSelection();
          if (s && !s.isCollapsed) return;
          const box = root.current!.getBoundingClientRect();
          const [x, y] = [e.clientX - box.left, e.clientY - box.top];
          const hit = marks.find((m) => lines[m.id]?.some((l) => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h));
          if (hit) edit(hit);
        }}
      >
        {children}
      </div>
      {bar ? (
        <div key={`${bar.start}-${bar.end}`} className="mkr-bar" role="toolbar" aria-label="Mark this text" style={{ left: bar.x, top: bar.y, background: ink, color: paper }}>
          {note === null ? (
            <>
              {colors.map((c) => (
                <button key={c.value} type="button" aria-label={c.name} onClick={() => (paint(c.value), close())}>
                  <span className="mkr-dot" style={{ background: c.value, boxShadow: current?.color === c.value ? `0 0 0 3px ${ink}, 0 0 0 5px ${paper}` : undefined }} />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const mark = bar.mark ?? paint(colors[0]!.value);
                  setNote(marks.find((m) => m.id === mark)?.note ?? "");
                  setBar({ ...bar, mark });
                  getSelection()?.removeAllRanges();
                }}
                style={{ padding: "0 12px" }}
              >
                {current?.note ? "Edit note" : "Note"}
              </button>
              {bar.mark ? <button type="button" aria-label="Remove mark" onClick={() => (save(marks.filter((m) => m.id !== bar.mark)), close())}><svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button> : null}
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save(marks.map((m) => (m.id === bar.mark ? { ...m, note: note.trim() || undefined } : m)));
                close();
              }}
              style={{ display: "flex", gap: 4 }}
            >
              <input autoFocus aria-label="Note" placeholder="Write a note" value={note} onChange={(e) => setNote(e.target.value)} />
              <button type="submit" style={{ padding: "0 12px" }}>Save</button>
            </form>
          )}
        </div>
      ) : null}
      {list && marks.length ? (
        <ul className="mkr-list" aria-label="Marks">
          {marks.map((m) => (
            <li key={m.id} style={{ borderTop: `1px solid color-mix(in oklab, ${ink} 13%, ${paper})` }}>
              <button type="button" onClick={() => edit(m, true)}>
                <span aria-hidden style={{ gridRow: "1 / 3", borderRadius: 3, background: m.color }} />
                <span>{(quotes[m.id] ?? "").length > 90 ? `${quotes[m.id]!.slice(0, 88)}…` : quotes[m.id]}</span>
                {m.note ? <span style={{ gridColumn: 2, fontSize: 15, color: `color-mix(in oklab, ${ink} 66%, ${paper})` }}>{m.note}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <style href="aceternal-marker" precedence="default">{CSS}</style>
    </div>
  );
}
