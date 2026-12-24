"use client";

/*
  Chat: a conversation in which nothing pops up from nowhere. The words you typed leave the field and become the
  bubble, and the three dots of the other side open into the answer. Self-contained: React only.
*/

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type ChatMessage = { id: string; from: "me" | "them"; text: ReactNode };

export type ChatProps = {
  messages: ChatMessage[];
  /** Add the message to `messages` yourself, right away. */
  onSend: (text: string) => void;
  /** The other side is writing. */
  typing?: boolean;
  placeholder?: string;
  label?: string;
  color?: string;
  colorInk?: string;
  ink?: string;
  paper?: string;
  /** Bubbles of the other side. */
  bubble?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.08,.3,1)";
const CSS = `
.cht{display:flex;flex-direction:column;width:100%;height:560px;box-sizing:border-box;overflow:hidden;border-radius:26px;font-size:16px;line-height:1.4}
.cht-log{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;padding:20px 16px 8px;overscroll-behavior:contain}
.cht-log::-webkit-scrollbar{display:none}
.cht-in{display:flex;flex-direction:column;justify-content:flex-end;min-height:100%;margin:0;padding:0;list-style:none}
.cht-row{display:flex;margin-top:3px}
.cht-row[data-first=true]{margin-top:14px}
.cht-bub{position:relative;max-width:min(78%,440px);box-sizing:border-box;padding:10px 15px;overflow-wrap:anywhere;white-space:pre-wrap}
.cht-bub>span{display:block;width:max-content;max-width:100%}
.cht-form{position:relative;display:flex;align-items:flex-end;gap:8px;margin:8px 12px 12px;padding:5px;border-radius:25px;transition:box-shadow .2s}
.cht-form:focus-within{box-shadow:0 0 0 2px var(--cht-ring)}
.cht-form textarea{flex:1;min-width:0;height:24px;max-height:120px;margin:8px 0 8px 12px;padding:0;border:0;outline:0;resize:none;background:none;color:inherit;font:inherit;line-height:24px;scrollbar-width:none}
.cht-form textarea::placeholder{color:inherit;opacity:.62}
.cht-go{flex:none;width:40px;height:40px;border:0;border-radius:20px;display:grid;place-items:center;cursor:pointer;transition:background-color .25s,color .25s,transform .2s}
.cht-go:active{transform:scale(.88)}
.cht-go:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@keyframes cht-dot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-5px);opacity:1}}
.cht-dots{display:flex!important;gap:5px;align-items:center;height:22px}
.cht-dots i{width:8px;height:8px;border-radius:4px;background:currentColor;animation:cht-dot 1.1s infinite}
@media(prefers-reduced-motion:reduce){.cht *{animation:none!important;transition:none!important}}
`;

export function Chat({ messages, onSend, typing = false, placeholder = "Message", label = "Conversation", color = "#1d3bff", colorInk = "#ffffff", ink = "#111113", paper = "#ffffff", bubble = "#ececef", className, style }: ChatProps) {
  const log = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const from = useRef<DOMRect | null>(null);
  const dots = useRef<{ w: number; h: number } | null>(null);
  const seen = useRef({ n: messages.length, typing, high: 0 });
  const [text, setText] = useState("");

  useLayoutEffect(() => {
    const [l, u] = [log.current, list.current];
    if (!l || !u) return;
    const old = seen.current;
    const high = u.scrollHeight;
    const grown = messages.length > old.n;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = l.scrollHeight - l.scrollTop - l.clientHeight < 260 || !!from.current;
    if (near) l.scrollTop = l.scrollHeight;
    const last = u.querySelector<HTMLElement>('[data-last="true"] .cht-bub');
    const rows = [...u.children].slice(0, grown || typing ? -1 : undefined) as HTMLElement[];
    if (!calm && old.high && near && (grown || typing !== old.typing)) {
      // What was there moves up by exactly the room that the new bubble takes.
      const row = u.lastElementChild as HTMLElement | null;
      const by = grown && dots.current && !from.current ? row!.offsetHeight - dots.current.h : grown || typing ? (row?.offsetHeight ?? 0) + (row ? parseFloat(getComputedStyle(row).marginTop) : 0) : -46;
      if (Math.abs(by) > 1) rows.slice(-14).forEach((r) => r.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 420, easing: EASE }));
    }
    if (grown && last && !calm) {
      const b = last.getBoundingClientRect();
      const f = from.current;
      const words = last.firstElementChild as HTMLElement;
      if (f && messages[messages.length - 1]!.from === "me") {
        const w = words.getBoundingClientRect();
        // The words start on the words in the field. The colour comes up on the way.
        last.animate([{ transform: `translate(${f.left - w.left}px, ${f.top - w.top}px)`, backgroundColor: "transparent", color: ink }, { backgroundColor: color, color: colorInk, offset: 0.45 }, { transform: "none", backgroundColor: color, color: colorInk }], { duration: 520, easing: "cubic-bezier(.3,.9,.25,1)" });
      } else if (dots.current) {
        const d = dots.current;
        // The words keep their final lines while the bubble opens around them.
        words.style.width = `${words.getBoundingClientRect().width}px`;
        words.style.maxWidth = "none";
        last.style.overflow = "hidden";
        last.animate([{ width: `${d.w}px`, height: `${d.h}px` }, { width: `${b.width}px`, height: `${b.height}px` }], { duration: 440, easing: EASE }).onfinish = () => (last.style.overflow = "");
        words.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: 440 }).onfinish = () => (words.style.width = words.style.maxWidth = "");
      } else last.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: EASE });
    }
    const d = u.querySelector<HTMLElement>("[data-dots]");
    if (d && !old.typing && !calm) d.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.25,1.5,.4,1)" });
    dots.current = d ? { w: d.offsetWidth, h: d.offsetHeight } : null;
    from.current = null;
    seen.current = { n: messages.length, typing, high };
  }, [messages, typing, color, colorInk, ink]);

  const size = (el: HTMLTextAreaElement) => {
    el.style.height = "24px";
    el.style.height = `${Math.min(120, el.scrollHeight)}px`;
  };
  const send = () => {
    const el = field.current;
    const words = text.trim();
    if (!words || !el) return;
    from.current = el.getBoundingClientRect();
    onSend(words);
    setText("");
    el.style.height = "24px";
    el.focus();
  };
  const shape = (me: boolean, first: boolean, last: boolean) => {
    const [r, s] = [20, 6];
    return me ? `${r}px ${first ? r : s}px ${last ? r : s}px ${r}px` : `${first ? r : s}px ${r}px ${r}px ${last ? r : s}px`;
  };
  return (
    <div className={`cht ${className ?? ""}`} style={{ background: paper, color: ink, "--cht-ring": color, ...style } as CSSProperties}>
      <div ref={log} className="cht-log" role="log" aria-label={label} tabIndex={0} style={{ outlineOffset: -3 }}>
        <ul ref={list} className="cht-in">
          {messages.map((m, i) => {
            const me = m.from === "me";
            const first = messages[i - 1]?.from !== m.from;
            const last = messages[i + 1]?.from !== m.from && !(typing && !me && i === messages.length - 1);
            return (
              <li key={m.id} className="cht-row" data-first={first} data-last={i === messages.length - 1} style={{ justifyContent: me ? "flex-end" : "flex-start" }}>
                <div className="cht-bub" style={{ borderRadius: shape(me, first, last), background: me ? color : bubble, color: me ? colorInk : ink, transition: "border-radius .3s" }}><span>{m.text}</span></div>
              </li>
            );
          })}
          {typing ? (
            <li className="cht-row" data-first={messages[messages.length - 1]?.from !== "them"}>
              <div data-dots className="cht-bub" role="img" aria-label="Writing" style={{ borderRadius: shape(false, messages[messages.length - 1]?.from !== "them", true), background: bubble, transformOrigin: "0 100%" }}>
                <span className="cht-dots">{[0, 1, 2].map((i) => <i key={i} style={{ animationDelay: `${i * 0.14}s` }} />)}</span>
              </div>
            </li>
          ) : null}
        </ul>
      </div>
      <form
        className="cht-form"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        style={{ background: bubble }}
      >
        <textarea
          ref={field}
          rows={1}
          aria-label={placeholder}
          placeholder={placeholder}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            size(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
        />
        <button type="submit" className="cht-go" aria-label="Send" style={{ background: text.trim() ? color : `color-mix(in oklab, ${ink} 12%, ${bubble})`, color: text.trim() ? colorInk : `color-mix(in oklab, ${ink} 60%, ${bubble})` }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 15V3M4 8l5-5 5 5" /></svg>
        </button>
      </form>
      <style href="aceternal-chat" precedence="default">{CSS}</style>
    </div>
  );
}
