"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
  NewFolder: folders side by side, and after the last one the outline of the next. Press the outline and it becomes a
  folder there and then, with a field for its name on the front. What you put in slides in from behind the frosted
  front, and looks out further when you point at it. React only.
*/

export type Folder = {
  id: string;
  name: string;
  /** What is in it, first to last: pictures or anything else. The last three look out. */
  works?: ReactNode[];
  /** How many there are, if that is more than you pass in works. */
  count?: number;
};

export type NewFolderProps = {
  /** From first to last. New ones belong at the end. Leave it out and it remembers for itself. */
  folders?: Folder[];
  defaultFolders?: Folder[];
  /** A name was given. With your own folders, add it at the end of them. */
  onCreate?: (name: string) => void;
  onOpen?: (folder: Folder) => void;
  /** Words on the outline, in the field and on the buttons. */
  label?: string;
  placeholder?: string;
  create?: string;
  cancel?: string;
  /** Words under the name. */
  count?: (n: number) => string;
  /** Width of a folder, in px. It gets smaller when there is less room. */
  size?: number;
  /** Colours of the front, the back, the words and the button. */
  paper?: string;
  back?: string;
  ink?: string;
  accent?: string;
  accentInk?: string;
  className?: string;
  style?: CSSProperties;
};

const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;
/** All lengths are parts of a folder that is 594 wide and 432 high. */
const u = (n: number) => `${+(n / 5.94).toFixed(3)}cqw`;
const SHAPE = "M1 52C1 16 16 1 52 1H184c26 0 39 10 51 22s22 18 44 18H542c36 0 51 15 51 51V380c0 36-15 51-51 51H52C16 431 1 416 1 380Z";
const CSS = `
.nfo{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--size)),1fr));gap:calc(var(--size)*.055);margin:0;padding:0;list-style:none;color:var(--ink);letter-spacing:-.014em}
.nfo>li{container-type:inline-size;min-width:0;max-width:calc(var(--size)*1.5)}
.nfo>li:last-child:not(:first-child){animation:nfo-in .6s .12s ${SPRING} backwards}
.nfo-f{position:relative;height:${u(432)};font-size:max(13px,${u(37)});line-height:1.25;isolation:isolate}
.nfo-f>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.nfo-l{fill:color-mix(in srgb,var(--back) 0%,#0000);stroke:color-mix(in srgb,var(--ink) 26%,#0000);stroke-width:3.400;stroke-dasharray:12 9.500;transition:fill .25s,stroke .25s,opacity .3s}
.nfo-k{fill:var(--back);opacity:0;transition:opacity .3s}
.nfo-n{outline:none}
.nfo-n:focus-visible~svg .nfo-l{stroke:var(--ink);stroke-width:5}
.nfo-f[data-at=new]:hover .nfo-l{fill:color-mix(in srgb,var(--back) 42%,#0000);stroke:color-mix(in srgb,var(--ink) 48%,#0000)}
.nfo-f:not([data-at=new]) .nfo-l{opacity:0}
.nfo-f:not([data-at=new]) .nfo-k{opacity:1}
.nfo-n,.nfo-o{position:absolute;inset:0;z-index:3;padding:0;border:0;border-radius:${u(50)};background:none;color:inherit;font:inherit;cursor:pointer;outline-offset:3px;outline-color:#2f6bff;-webkit-tap-highlight-color:transparent}
.nfo-n span{position:absolute;left:${u(38)};bottom:${u(40)};display:grid;gap:${u(20)};font-weight:520;text-align:left;transition:opacity .2s,filter .2s,transform .4s ${SPRING}}
.nfo-n svg{width:${u(36)};height:${u(36)};overflow:visible}
.nfo-f:not([data-at=new]) .nfo-n{visibility:hidden;transition:visibility 0s .2s}
.nfo-f:not([data-at=new]) .nfo-n span{opacity:0;filter:blur(4px);transform:translateY(-${u(30)})}
.nfo-w{position:absolute;left:50%;top:${u(44)};width:${u(272)};height:${u(206)};margin-left:${u(-136)};border-radius:${u(26)};overflow:hidden;background:#fff;box-shadow:0 ${u(3)} ${u(14)} #00000026;transform:translate(calc(var(--x)*${u(1)}),calc(var(--y)*${u(1)})) rotate(var(--r));transition:transform .55s ${SPRING};animation:nfo-up .6s ${SPRING} backwards}
.nfo-w>*{display:block;width:100%;height:100%;object-fit:cover}
.nfo-p{position:absolute;left:0;right:0;bottom:0;z-index:1;height:${u(237)};border-radius:${u(50)};overflow:hidden;transition:height .5s ${SPRING},transform .5s ${SPRING},opacity .25s;background:linear-gradient(color-mix(in srgb,var(--paper) 62%,#0000),color-mix(in srgb,var(--paper) 90%,#0000) 34%,var(--paper) 56%);-webkit-backdrop-filter:blur(${u(30)});backdrop-filter:blur(${u(30)});box-shadow:0 ${u(6)} ${u(22)} #0000000a}
.nfo-p::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 max(.75px,${u(2.5)}) color-mix(in srgb,var(--ink) 7%,#0000),inset 0 max(1px,${u(4)}) 0 color-mix(in srgb,#fff var(--rim),#0000);pointer-events:none}
.nfo-f[data-at=new] .nfo-p{opacity:0;transform:translateY(${u(46)});visibility:hidden}
.nfo-f[data-at=edit] .nfo-p{height:${u(296)}}
.nfo-t{position:absolute;left:${u(38)};right:${u(38)};bottom:${u(36)};z-index:2;display:grid;gap:${u(8)};pointer-events:none}
.nfo-t b{font-weight:540;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:transform .55s ${SPRING},opacity .12s}
.nfo-t small{display:grid;height:1.25em;font-size:.93em;color:color-mix(in srgb,var(--ink) 66%,var(--paper))}
.nfo-t small span{grid-area:1/1;animation:nfo-say .45s .05s ease-out backwards}
.nfo-f:not([data-at=folder]) .nfo-t{visibility:hidden}
.nfo-f:not([data-at=folder]) .nfo-t b{transform:translate(${u(32)},${u(-104)});opacity:0}
.nfo-e{position:absolute;inset:auto ${u(37)} ${u(32)};z-index:3;display:grid;grid-template-columns:1fr 1fr;gap:${u(17)};transition:opacity .28s .08s,filter .28s .08s,transform .5s ${SPRING}}
.nfo-e input,.nfo-e button{box-sizing:border-box;min-width:0;width:100%;height:${u(108)};border:0;border-radius:${u(36)};font:inherit;letter-spacing:inherit}
.nfo-e input{grid-column:1/-1;padding:0 ${u(32)};background:color-mix(in srgb,var(--ink) 9%,var(--paper));color:inherit;outline:none;caret-color:var(--ink)}
.nfo-e input::placeholder{color:color-mix(in srgb,var(--ink) 62%,var(--paper));opacity:1}
.nfo-e button{padding:0;background:color-mix(in srgb,var(--ink) 6%,var(--paper));color:inherit;font-weight:520;cursor:pointer;outline-offset:2px;outline-color:#2f6bff;transition:scale .3s ${SPRING},background-color .2s}
.nfo-e button[type=submit]{background:var(--accent);color:var(--accent-ink)}
.nfo-e button:hover{background:color-mix(in srgb,var(--ink) 11%,var(--paper))}
.nfo-e button[type=submit]:hover{background:color-mix(in srgb,var(--accent) 85%,var(--accent-ink))}
.nfo-e button:active{scale:.965}
.nfo-e[data-no] input{animation:nfo-no .4s}
.nfo-f:not([data-at=edit]) .nfo-e{opacity:0;filter:blur(5px);visibility:hidden;transition:opacity .16s,filter .16s,visibility 0s .16s}
.nfo-f[data-at=new] .nfo-e{transform:translateY(${u(60)})}
@media (hover:hover){.nfo-f[data-at=folder][data-full]:hover .nfo-p{height:${u(212)}}.nfo-f[data-at=folder]:hover .nfo-w{transform:translate(calc(var(--x)*${u(1.07)}),calc(var(--y)*${u(1)} - ${u(20)})) rotate(calc(var(--r)*1.25)) scale(1.02)}}
.nfo-f[data-at=folder]:has(.nfo-o:focus-visible) .nfo-w{transform:translate(calc(var(--x)*${u(1.07)}),calc(var(--y)*${u(1)} - ${u(20)})) rotate(calc(var(--r)*1.25)) scale(1.02)}
.nfo-v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@keyframes nfo-in{from{opacity:0;transform:translateX(-14px)}}
@keyframes nfo-up{from{transform:translate(0,${u(150)}) rotate(0deg)}}
@keyframes nfo-say{from{opacity:0;filter:blur(5px)}}
@keyframes nfo-no{20%,60%{transform:translateX(-5px)}40%,80%{transform:translateX(5px)}}
@media (prefers-reduced-motion:reduce){.nfo *,.nfo>li:last-child:not(:first-child){transition-duration:.01s!important;transition-delay:0s!important;animation:none!important}}
`;
/** Where they stand, by how many look out: the first goes left, the second right, the third in front of both. */
const PLACE: [number, number, number][][] = [[], [[0, 0, -1.5]], [[-66, 8, -5], [74, 2, 5]], [[-146, 24, -7.500], [150, 20, 7.500], [0, 2, -1]]];

export function NewFolder({ folders, defaultFolders = [], onCreate, onOpen, label = "New folder", placeholder = "Name", create = "Create", cancel = "Cancel", count = (n) => (n === 0 ? "Empty" : n === 1 ? "1 thing" : `${n} things`), size = 300, paper = "#f3f3f3", back = "#dfdfdf", ink = "#0b0b0c", accent = "#0b0b0c", accentInk = "#ffffff", className, style }: NewFolderProps) {
  const [own, setOwn] = useState(defaultFolders);
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState("");
  const [no, setNo] = useState(false);
  const [said, setSaid] = useState("");
  const id = useId(), box = useRef<HTMLUListElement>(null), field = useRef<HTMLInputElement>(null);
  const list = folders ?? own, back2 = useRef(false);
  /** Somebody is using it, rather than a script. Only then may it take the focus. */
  const hand = useRef(false);

  useEffect(() => { if (edit && hand.current) field.current?.focus({ preventScroll: true }); }, [edit]);
  // After a cancel the outline has the focus again, and after a create the new folder.
  useEffect(() => { if (!edit && back2.current) { back2.current = false; box.current?.querySelector<HTMLElement>("li:last-child .nfo-n")?.focus({ preventScroll: true }); } }, [edit]);
  const inside = () => !!box.current?.contains(document.activeElement);
  const shut = () => { back2.current = inside(); setEdit(false); setName(""); };
  const make = () => {
    const n = name.trim();
    if (!n) { setNo(true); if (inside()) field.current?.focus({ preventScroll: true }); return; }
    if (!folders) setOwn([...own, { id: `${id}${own.length}`, name: n }]);
    back2.current = inside();
    setEdit(false); setName(""); setSaid(n);
    onCreate?.(n);
  };
  // The outline is the next folder already, so it keeps its place in the list when it becomes one.
  return (
    <>
      <ul ref={box} className={className ? `nfo ${className}` : "nfo"} style={{ "--size": `${size}px`, "--paper": paper, "--back": back, "--ink": ink, "--accent": accent, "--accent-ink": accentInk, "--rim": "70%", ...style } as CSSProperties}>
        <style href="newfolder" precedence="default">{CSS}</style>
        {Array.from({ length: list.length + 1 }, (_, i) => {
          const f = list[i], at = f ? "folder" : edit ? "edit" : "new", all = f?.works ?? [], from = Math.max(0, all.length - 3), out = all.slice(from), n = f ? f.count ?? all.length : 0;
          return (
            <li key={i}>
              <div className="nfo-f" data-at={at} data-full={out.length ? "" : undefined}>
                {f ? <button type="button" className="nfo-o" aria-label={`${f.name}, ${count(n)}`} onClick={() => onOpen?.(f)} /> : (
                  <button type="button" className="nfo-n" onClick={(e) => { hand.current = e.detail > 0 || document.activeElement === e.currentTarget; setNo(false); setEdit(true); }} tabIndex={edit ? -1 : undefined}>
                    <span><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" aria-hidden><path d="M18 3v30M3 18h30" /></svg>{label}</span>
                  </button>
                )}
                <svg viewBox="0 0 594 432" aria-hidden><path className="nfo-k" d={SHAPE} /><path className="nfo-l" d={SHAPE} /></svg>
                {out.map((w, j) => { const [x, y, r] = PLACE[out.length]![j]!; return <div key={from + j} className="nfo-w" aria-hidden style={{ "--x": x, "--y": y, "--r": `${r}deg` } as CSSProperties}>{w}</div>; })}
                <div className="nfo-p" />
                <div className="nfo-t" aria-hidden><b>{f?.name ?? name}</b><small>{f ? <span key={n}>{count(n)}</span> : null}</small></div>
                <form className="nfo-e" data-no={no ? "" : undefined} inert={at !== "edit"} onAnimationEnd={() => setNo(false)} onSubmit={(e) => { e.preventDefault(); make(); }} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); shut(); } }}>
                  <input ref={f ? undefined : field} value={f ? f.name : name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" maxLength={60} />
                  <button type="submit">{create}</button>
                  <button type="button" onClick={shut}>{cancel}</button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
      <span className="nfo-v" role="status">{said}</span>
    </>
  );
}
