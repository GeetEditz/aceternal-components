"use client";

/*
  Rewrite: swap a sentence or paragraph for another and it re-sets itself. Words both versions share
  glide to their new places, words that are gone fade where they stood, and only the new words arrive,
  tinted for a moment so the eye finds what changed. Self-contained: React only.
*/

import { useLayoutEffect, useRef, useState, type CSSProperties, type ElementType } from "react";

export type RewriteProps = {
  text: string;
  as?: ElementType;
  /** ms for words to travel to their new places. */
  duration?: number;
  /** ms between one new word arriving and the next. */
  stagger?: number;
  /** New words are tinted this colour before settling into the text colour. "" for no tint. */
  highlight?: string;
  className?: string;
  style?: CSSProperties;
};

type Token = { id: number; word: string };
type State = { text: string; tokens: Token[]; gone: Token[]; turn: number; next: number };

const split = (s: string) => s.split(/\s+/).filter(Boolean);

/* Keep the identity of every word that survives, so it can travel instead of being redrawn. */
function diff(prev: State, text: string): State {
  const pool = new Map<string, Token[]>();
  for (const t of prev.tokens) pool.set(t.word, [...(pool.get(t.word) ?? []), t]);
  let next = prev.next;
  const tokens = split(text).map((word) => pool.get(word)?.shift() ?? { id: next++, word });
  const kept = new Set(tokens.map((t) => t.id));
  return { text, tokens, gone: prev.tokens.filter((t) => !kept.has(t.id)), turn: prev.turn + 1, next };
}

const EASE = "cubic-bezier(.3,.7,0,1)";

export function Rewrite({ text, as: Tag = "p", duration = 700, stagger = 24, highlight = "#e8590c", className, style }: RewriteProps) {
  const [state, setState] = useState<State>(() => {
    const words = split(text);
    return { text, tokens: words.map((word, id) => ({ id, word })), gone: [], turn: 0, next: words.length };
  });
  if (state.text !== text) setState(diff(state, text));

  const box = useRef<HTMLSpanElement>(null);
  const spots = useRef(new Map<number, { x: number; y: number }>());
  const height = useRef(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const words = [...el.querySelectorAll<HTMLSpanElement>("[data-w]")];
    const now = new Map(words.map((w) => [Number(w.dataset.w), { x: w.offsetLeft, y: w.offsetTop }]));
    const ghosts: HTMLSpanElement[] = [];

    if (state.turn > 0 && !reduced) {
      let fresh = 0;
      for (const w of words) {
        const id = Number(w.dataset.w);
        const from = spots.current.get(id);
        const to = now.get(id)!;
        w.getAnimations().forEach((a) => a.cancel());
        if (from) {
          const dx = from.x - to.x;
          const dy = from.y - to.y;
          if (dx || dy) {
            // Removed words clear first. A word changing lines dims on the way, so crossings don't clash.
            const wait = duration * 0.12;
            w.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration, delay: wait, easing: EASE, fill: "backwards" });
            if (dy) w.animate([{ opacity: 1 }, { opacity: 0.12, offset: 0.25 }, { opacity: 0.12, offset: 0.45 }, { opacity: 1 }], { duration, delay: wait, fill: "backwards" });
          }
        } else {
          const delay = duration * 0.55 + fresh++ * stagger;
          w.animate(
            [
              { opacity: 0, transform: "translateY(.3em)", filter: "blur(5px)" },
              { opacity: 1, transform: "none", filter: "blur(0)" },
            ],
            { duration: duration * 0.7, delay, easing: EASE, fill: "backwards" },
          );
          if (highlight) w.animate([{ color: highlight }, { color: highlight, offset: 0.6 }, {}], { duration: duration * 2.2, delay, fill: "backwards" });
        }
      }
      for (const t of state.gone) {
        const from = spots.current.get(t.id);
        if (!from) continue;
        const g = document.createElement("span");
        g.textContent = t.word;
        g.style.cssText = `position:absolute;left:${from.x}px;top:${from.y}px;white-space:pre;pointer-events:none`;
        el.appendChild(g);
        ghosts.push(g);
        g.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-.3em)", filter: "blur(5px)" }], { duration: duration * 0.3, easing: "ease-out", fill: "forwards" }).onfinish = () => g.remove();
      }
      const h = el.offsetHeight;
      if (height.current && h !== height.current) el.animate([{ height: `${height.current}px` }, { height: `${h}px` }], { duration, easing: EASE });
    }

    spots.current = now;
    height.current = el.offsetHeight;
    const ro = new ResizeObserver(() => {
      spots.current = new Map(words.map((w) => [Number(w.dataset.w), { x: w.offsetLeft, y: w.offsetTop }]));
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      ghosts.forEach((g) => g.remove());
    };
  }, [state, duration, stagger, highlight]);

  return (
    <Tag className={className} style={style}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>{state.text}</span>
      <span ref={box} aria-hidden style={{ position: "relative", display: "block" }}>
        {state.tokens.map((t, i) => (
          <span key={t.id}>
            <span data-w={t.id} style={{ display: "inline-block", whiteSpace: "pre" }}>
              {t.word}
            </span>
            {i < state.tokens.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </Tag>
  );
}
