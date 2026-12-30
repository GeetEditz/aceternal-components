"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as RPointer, type ReactNode } from "react";
import { createPortal } from "react-dom";

/*
  Peek: an underlined word that shows where it goes. Point at it and its line drops off and opens into a small window
  with the real website in it, which you can scroll, or with a banner of your own. Press it to go there. On a phone the
  first tap shows it and the second one goes. React only.
*/

export type PeekProps = {
  href: string;
  /** The words in the text. */
  children: ReactNode;
  /** Name at the foot of the window. The address, if left out. */
  title?: string;
  /** Shown instead of the website: a picture or anything else. Use it for sites that refuse to be framed. */
  banner?: ReactNode;
  /** Colour of the line, and of the window while the website loads. */
  color?: string;
  /** Colours of the foot of the window: behind the name, and the name. */
  paper?: string;
  ink?: string;
  /** Width of the window, in px. It gets smaller when there is less room. */
  width?: number;
  /** Height of the picture, as a share of its width. */
  ratio?: number;
  /** How wide the website thinks its own window is. */
  screen?: number;
  /** How long the pointer has to rest on the words, in ms. */
  delay?: number;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
};

type Spot = { x: number; y: number; w: number; from: number; to: number; up: boolean; font: string };

const FOOT = 52, GAP = 12, EDGE = 12;
/** A spring that settles without a bounce, as a CSS easing. */
const SPRING = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : +(1 - (1 + i * 0.32) * Math.exp(-i * 0.32)).toFixed(4))).join()})`;

const CSS = `
.pek{color:inherit;text-decoration:none;cursor:pointer;background:linear-gradient(var(--pek),var(--pek)) 0 100%/100% .075em no-repeat;padding-bottom:.04em;-webkit-box-decoration-break:clone;box-decoration-break:clone;transition:background-size .3s ${SPRING};-webkit-tap-highlight-color:transparent}
@media (hover:hover){.pek:hover{background-size:100% .16em}}
.pek[data-open]{background-size:100% 0}
.pek:focus-visible{outline:2px solid currentColor;outline-offset:.15em;border-radius:.1em}
.pek-w{position:absolute;z-index:1000}
.pek-w::before{content:"";position:absolute;inset:0;border-radius:16px;box-shadow:0 0 0 1px #0000000f,0 2px 6px #00000014,0 28px 56px -16px #0000004d;animation:pek-f .45s .28s backwards}
.pek-c{position:relative;overflow:hidden;border-radius:16px;background:var(--pek-p);color:var(--pek-i)}
.pek-v{position:relative;overflow:hidden;background:var(--pek)}
.pek-v>iframe{position:absolute;left:0;top:0;border:0;background:#fff;transform-origin:0 0;opacity:0;transition:opacity .35s}
.pek-v>iframe[data-on]{opacity:1}
.pek-v>div{position:absolute;inset:0}
.pek-v>div>img{display:block;width:100%;height:100%;object-fit:cover}
.pek-v>i{position:absolute;left:50%;top:50%;width:96px;height:3px;margin:-1px 0 0 -48px;border-radius:2px;overflow:hidden;background:#ffffff4d}
.pek-v>i::after{content:"";position:absolute;inset:0;border-radius:2px;background:#fff;animation:pek-l 1.1s ease-in-out infinite}
.pek-a{display:flex;align-items:center;gap:10px;height:${FOOT}px;box-sizing:border-box;padding:0 16px;color:inherit;text-decoration:none;font-size:15px;line-height:1;letter-spacing:-.012em;outline-offset:-4px}
.pek-a b{font-weight:600;white-space:nowrap}
.pek-a span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3;opacity:.66}
.pek-a svg{flex:none;width:18px;height:18px;transition:transform .3s ${SPRING}}
.pek-a:hover svg{transform:translate(2px,-2px)}
@keyframes pek-f{from{opacity:0}}
@keyframes pek-l{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@media (prefers-reduced-motion:reduce){.pek,.pek-a svg{transition:none}.pek-w{animation:pek-f .2s}}
`;

const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Peek({ href, children, title, banner, color = "#2563eb", paper = "#ffffff", ink = "#17171a", width = 420, ratio = 0.62, screen = 1280, delay = 90, onOpenChange, className, style }: PeekProps) {
  const link = useRef<HTMLAnchorElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const tell = useRef(onOpenChange);
  const leaving = useRef(false);
  const timer = useRef(0);
  const finger = useRef(false);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [shut, setShut] = useState(false);
  const [ready, setReady] = useState(false);
  const site = href.replace(/^\w+:\/\/(www\.)?/, "").replace(/\/$/, "");

  useEffect(() => { tell.current = onOpenChange; }, [onOpenChange]);

  /** From the line under the word to the whole window, or back. */
  const grow = useCallback((s: Spot, back: boolean) => {
    const el = card.current!.querySelector<HTMLElement>(".pek-c")!, h = el.offsetHeight;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const line = { clipPath: `inset(${s.up ? h - 3 : 0}px ${Math.max(0, s.w - s.to)}px ${s.up ? 0 : h - 3}px ${Math.max(0, s.from)}px round 2px)`, transform: `translateY(${s.up ? GAP : -GAP}px)` };
    const whole = { clipPath: "inset(0px 0px 0px 0px round 16px)", transform: "none" };
    return el.animate(back ? [whole, line] : [line, whole], { duration: back ? 260 : 620, easing: back ? "cubic-bezier(.4,0,.2,1)" : SPRING, fill: "both" });
  }, []);

  const close = useCallback(() => {
    if (leaving.current || !spot) return;
    leaving.current = true;
    setShut(true);
    const done = () => { setSpot(null); setShut(false); setReady(false); };
    const run = grow(spot, true);
    if (run) run.onfinish = done; else done();
    tell.current?.(false);
  }, [grow, spot]);

  /** `x` and `y` say which line was meant, when the words run over two. */
  const open = (x = -1, y = -1) => {
    if (spot || leaving.current || !link.current) return;
    const lines = [...link.current.getClientRects()], line = lines.find((r) => y >= r.top && y <= r.bottom && x >= r.left - 1 && x <= r.right + 1) ?? lines[0]!;
    const page = document.documentElement.clientWidth, most = Math.min(width, page - EDGE * 2), above = line.top - GAP - EDGE, below = innerHeight - line.bottom - GAP - EDGE;
    // Above the words if it can be, a little smaller if need be. Below only when there is no room for that.
    const fits = (room: number) => Math.min(most, (room - FOOT) / ratio), up = fits(above) >= most * 0.7 || above >= below, w = Math.max(most * 0.7, fits(up ? above : below)), h = w * ratio + FOOT;
    const left = Math.min(page - EDGE - w, Math.max(EDGE, line.left + line.width / 2 - w / 2));
    setSpot({ x: left + scrollX, y: (up ? line.top - GAP - h : line.bottom + GAP) + scrollY, w, from: line.left - left, to: line.right - left, up, font: getComputedStyle(link.current).fontFamily });
    tell.current?.(true);
  };

  const act = useRef({ open, close });
  useEffect(() => { act.current = { open, close }; });
  useEffect(() => () => clearTimeout(timer.current), []);

  const enter = (e: RPointer) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    clearTimeout(timer.current);
    const { clientX, clientY } = e;
    // Still closing from the last time: come back when it has.
    const go = () => { if (leaving.current) timer.current = window.setTimeout(go, 40); else act.current.open(clientX, clientY); };
    timer.current = window.setTimeout(go, delay);
  };
  // Time enough to cross the gap between the words and the window.
  const leave = (e: RPointer) => { if (e.pointerType === "touch") return; clearTimeout(timer.current); timer.current = window.setTimeout(() => act.current.close(), 220); };
  const stay = () => clearTimeout(timer.current);
  const press = (e: MouseEvent) => { if (finger.current && !spot) { e.preventDefault(); open(e.clientX, e.clientY); } };

  useBefore(() => { if (spot) grow(spot, false); else leaving.current = false; }, [spot, grow]);

  useEffect(() => {
    if (!spot) return;
    const away = (e: PointerEvent) => { const t = e.target as Node; if (!card.current?.contains(t) && !link.current?.contains(t)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const size = () => close();
    const wide = innerWidth, turned = () => { if (innerWidth !== wide) size(); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    window.addEventListener("resize", turned);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); window.removeEventListener("resize", turned); };
  }, [spot, close]);

  const vars = { "--pek": color, "--pek-p": paper, "--pek-i": ink } as CSSProperties, k = spot ? spot.w / screen : 1;

  return (
    <>
      <style href="pek" precedence="default">{CSS}</style>
      <a ref={link} href={href} target="_blank" rel="noopener" data-open={spot && !shut ? "" : undefined} className={className ? `pek ${className}` : "pek"} style={{ ...vars, ...style }} onPointerEnter={enter} onPointerLeave={leave} onPointerDown={(e) => { finger.current = e.pointerType === "touch"; }} onKeyDown={() => { finger.current = false; }} onClick={press} onFocus={(e) => { if (e.target.matches(":focus-visible")) open(); }} onBlur={() => close()}>{children}</a>
      {spot ? createPortal(
        <div ref={card} aria-hidden className="pek-w" onPointerEnter={stay} onPointerLeave={leave} style={{ ...vars, left: spot.x, top: spot.y, width: spot.w, fontFamily: spot.font }}>
          <div className="pek-c">
            <div className="pek-v" style={{ height: spot.w * ratio }}>
              {banner ? <div>{banner}</div> : (
                <>
                  {ready ? null : <i />}
                  {/* A little wider than the window, so that its scrollbar is outside. */}
                  <iframe src={href} title={title ?? site} tabIndex={-1} data-on={ready ? "" : undefined} onLoad={() => setReady(true)} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" style={{ width: screen + 20, height: screen * ratio, transform: `scale(${k})` }} />
                </>
              )}
            </div>
            <a className="pek-a" href={href} tabIndex={-1} target="_blank" rel="noopener">
              {title ? <b>{title}</b> : null}<span>{site}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7M8.500 7H17v8.500" /></svg>
            </a>
          </div>
        </div>, document.body) : null}
    </>
  );
}
