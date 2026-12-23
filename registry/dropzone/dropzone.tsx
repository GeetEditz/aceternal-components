"use client";

/*
  Dropzone: a file upload in which the file is a sheet of paper. It falls into the list from where you let it go, and
  fills up while it is being sent. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type DropzoneProps = {
  /** Sends one file. Report progress from 0 to 1; throw to show that it failed. */
  upload: (file: File, progress: (part: number) => void, signal: AbortSignal) => Promise<void>;
  accept?: string;
  multiple?: boolean;
  /** Largest file in bytes. */
  maxSize?: number;
  title?: string;
  note?: string;
  onRemove?: (file: File) => void;
  ink?: string;
  paper?: string;
  danger?: string;
  className?: string;
  style?: CSSProperties;
};

type Entry = { id: number; file: File; part: number; state: "sending" | "done" | "failed"; why?: string; from?: { x: number; y: number }; stop: AbortController };
const EASE = "cubic-bezier(.25,1.15,.3,1)";
const CSS = `
.dpz{width:100%;font-size:16px}
.dpz-zone{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;height:190px;box-sizing:border-box;border-radius:22px;text-align:center;cursor:pointer;transition:background-color .25s,height .45s ${EASE}}
.dpz-zone:focus-within{outline:2px solid currentColor;outline-offset:3px}
.dpz-zone input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.dpz-edge{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
@keyframes dpz-walk{to{stroke-dashoffset:-28}}
.dpz[data-over=true] .dpz-edge rect{animation:dpz-walk .5s linear infinite}
.dpz-pile{position:relative;width:64px;height:62px;margin-bottom:8px}
.dpz-pile svg{position:absolute;left:12px;top:4px;transition:transform .5s ${EASE}}
.dpz-pile svg:nth-child(1){transform:rotate(-7deg) translateX(-5px)}
.dpz-pile svg:nth-child(2){transform:rotate(6deg) translateX(5px)}
.dpz-zone:hover .dpz-pile svg:nth-child(1){transform:rotate(-13deg) translateX(-12px)}
.dpz-zone:hover .dpz-pile svg:nth-child(2){transform:rotate(12deg) translateX(12px)}
.dpz-zone:hover .dpz-pile svg:nth-child(3){transform:translateY(-5px)}
.dpz[data-over=true] .dpz-pile svg:nth-child(1){transform:rotate(-24deg) translate(-24px,2px)}
.dpz[data-over=true] .dpz-pile svg:nth-child(2){transform:rotate(24deg) translate(24px,2px)}
.dpz[data-over=true] .dpz-pile svg:nth-child(3){transform:translateY(-14px) scale(1.12)}
.dpz-fold{display:grid;grid-template-rows:1fr;transition:grid-template-rows .4s ${EASE},opacity .2s}
@starting-style{.dpz-fold{grid-template-rows:0fr}}
.dpz-fold[data-out=true]{grid-template-rows:0fr;opacity:0}
.dpz-fold>div{min-height:0;overflow:visible}
.dpz-fold[data-out=true]>div{overflow:hidden}
.dpz-row{display:flex;align-items:center;gap:16px;height:76px}
.dpz-sheet{position:relative;flex:none;width:40px;height:50px}
.dpz-sheet>*{position:absolute;inset:0}
.dpz-fill{transition:clip-path .35s ease-out}
.dpz-x{width:44px;height:44px;border:0;border-radius:12px;background:none;color:inherit;display:grid;place-items:center;cursor:pointer}
.dpz-x:focus-visible,.dpz-again:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
.dpz-tick{stroke-dasharray:22;stroke-dashoffset:22;transition:stroke-dashoffset .35s .1s ease-out}
.dpz-tick[data-on=true]{stroke-dashoffset:0}
@media(prefers-reduced-motion:reduce){.dpz *{transition:none!important;animation:none!important}}
`;
const size = (b: number) => (b < 1000 ? `${b} B` : b < 1e6 ? `${Math.round(b / 1000)} KB` : `${(b / 1e6).toFixed(1)} MB`);
const PAGE = "M6 .75h20.500L39.250 13.500V44A5.250 5.250 0 0 1 34 49.250H6A5.250 5.250 0 0 1 .75 44V6A5.250 5.250 0 0 1 6 .75z";
let count = 0;

export function Dropzone({ upload, accept, multiple = true, maxSize = Infinity, title = "Drop files here", note = "or click to choose", onRemove, ink = "#111113", paper = "#ffffff", danger = "#d4311f", className, style }: DropzoneProps) {
  const [list, setList] = useState<Entry[]>([]);
  const [out, setOut] = useState<number[]>([]);
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const live = useRef(new Set<AbortController>());
  useEffect(() => {
    const all = live.current;
    return () => all.forEach((c) => c.abort());
  }, []);

  const patch = (id: number, p: Partial<Entry>) => setList((l) => l.map((e) => (e.id === id ? { ...e, ...p } : e)));
  const send = async (e: Entry) => {
    live.current.add(e.stop);
    try {
      await upload(e.file, (part) => !e.stop.signal.aborted && patch(e.id, { part: Math.min(1, Math.max(0, part)) }), e.stop.signal);
      if (!e.stop.signal.aborted) patch(e.id, { part: 1, state: "done" });
    } catch {
      if (!e.stop.signal.aborted) patch(e.id, { state: "failed", why: "Could not be sent" });
    }
    live.current.delete(e.stop);
  };
  const allowed = (f: File) =>
    !accept ||
    accept.split(",").some((a) => {
      const t = a.trim().toLowerCase();
      return t.startsWith(".") ? f.name.toLowerCase().endsWith(t) : t.endsWith("/*") ? f.type.startsWith(t.slice(0, -1)) : f.type === t;
    });
  const take = (files: FileList | null, from?: { x: number; y: number }) => {
    const next = [...(files ?? [])].slice(0, multiple ? undefined : 1).map((file): Entry => {
      const why = !allowed(file) ? "This kind of file is not accepted" : file.size > maxSize ? `Larger than ${size(maxSize)}` : undefined;
      return { id: ++count, file, part: 0, state: why ? "failed" : "sending", why, from, stop: new AbortController() };
    });
    setList((l) => (multiple ? [...next, ...l] : next));
    next.forEach((e) => e.state === "sending" && void send(e));
  };
  const remove = (e: Entry) => {
    e.stop.abort();
    onRemove?.(e.file);
    setOut((o) => [...o, e.id]);
    setTimeout(() => {
      setList((l) => l.filter((x) => x.id !== e.id));
      setOut((o) => o.filter((x) => x !== e.id));
    }, 400);
  };
  /* A sheet starts where it was let go, and lands in its row. */
  const land = (n: HTMLSpanElement | null, e: Entry) => {
    if (!n || n.dataset.landed) return;
    n.dataset.landed = "1";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = n.getBoundingClientRect();
    const [x, y] = e.from ? [e.from.x - r.left - 20, e.from.y - r.top - 25] : [0, -70];
    n.style.zIndex = "3";
    n.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(${e.from ? -9 : -5}deg) scale(1.5)`, opacity: e.from ? 1 : 0 },
        { transform: `translate(${x * 0.3}px, ${y * 0.35}px) rotate(7deg) scale(1.25)`, opacity: 1, offset: 0.5 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 640, easing: "cubic-bezier(.3,.9,.3,1)" },
    ).onfinish = () => (n.style.zIndex = "");
  };

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  const page = (k: number) => (
    <svg key={k} width="40" height="50" viewBox="0 0 40 50"><path d={PAGE} fill={paper} stroke={soft(over ? 60 : 30)} strokeWidth="1.500" /><path d="M26.500 .75V13.500h12.750" fill="none" stroke={soft(over ? 60 : 30)} strokeWidth="1.500" /></svg>
  );
  return (
    <div className={`dpz ${className ?? ""}`} data-over={over} style={{ color: ink, ...style }}>
      <label
        className="dpz-zone"
        onDragEnter={(e) => {
          e.preventDefault();
          depth.current++;
          setOver(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          if (--depth.current <= 0) {
            depth.current = 0;
            setOver(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          depth.current = 0;
          setOver(false);
          take(e.dataTransfer.files, { x: e.clientX, y: e.clientY });
        }}
        style={{ background: over ? soft(6) : paper }}
      >
        <svg className="dpz-edge" aria-hidden><rect x="1" y="1" width="100%" height="100%" rx="21" fill="none" stroke={over ? ink : soft(28)} strokeWidth={over ? 2 : 1.5} strokeDasharray="8 6" style={{ width: "calc(100% - 2px)", height: "calc(100% - 2px)" }} /></svg>
        <span className="dpz-pile" aria-hidden>{[0, 1, 2].map(page)}</span>
        <strong style={{ fontWeight: 600 }}>{over ? "Let go to upload" : title}</strong>
        <span style={{ fontSize: 15, color: soft(64) }}>{note}</span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
        {list.map((e) => {
          const kind = (e.file.name.split(".").pop() ?? "").slice(0, 4).toUpperCase();
          const tone = e.state === "failed" ? danger : ink;
          const layer = (bg: string, fg: string, line: string) => (
            <svg width="40" height="50" viewBox="0 0 40 50" aria-hidden>
              <path d={PAGE} fill={bg} stroke={line} strokeWidth="1.500" />
              <path d="M26.500 .75V13.500h12.750" fill="none" stroke={fg} strokeOpacity=".5" strokeWidth="1.500" />
              {e.state === "done" ? null : <text x="20" y="35" textAnchor="middle" fontSize="11" fontWeight="700" fill={fg}>{kind}</text>}
              <path className="dpz-tick" data-on={e.state === "done"} d="M12.500 30.500l5.500 5.500 10-11" fill="none" stroke={fg} strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          );
          return (
            <li key={e.id} className="dpz-fold" data-out={out.includes(e.id)}>
              <div>
                <div className="dpz-row">
                  <span ref={(n) => land(n, e)} className="dpz-sheet">
                    <span>{layer(paper, tone, e.state === "failed" ? danger : soft(34))}</span>
                    <span className="dpz-fill" style={{ clipPath: `inset(${(1 - (e.state === "failed" ? 0 : e.part)) * 100}% 0 0 0)` }}>{layer(ink, paper, ink)}</span>
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 500 }}>{e.file.name}</span>
                    <span role="status" style={{ fontSize: 14, fontVariantNumeric: "tabular-nums", color: e.state === "failed" ? danger : soft(64) }}>
                      {e.state === "failed" ? e.why : e.state === "done" ? size(e.file.size) : `${Math.round(e.part * 100)}% of ${size(e.file.size)}`}
                    </span>
                  </span>
                  {e.state === "failed" && allowed(e.file) && e.file.size <= maxSize ? (
                    <button type="button" className="dpz-again" onClick={() => (patch(e.id, { state: "sending", part: 0, why: undefined }), void send(e))} style={{ height: 44, padding: "0 12px", border: 0, borderRadius: 12, background: "none", color: "inherit", font: "inherit", fontSize: 15, textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>Try again</button>
                  ) : null}
                  <button type="button" className="dpz-x" aria-label={`Remove ${e.file.name}`} onClick={() => remove(e)}><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden><path d="M2.500 2.500l9 9M11.500 2.500l-9 9" /></svg></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <style href="aceternal-dropzone" precedence="default">{CSS}</style>
    </div>
  );
}
