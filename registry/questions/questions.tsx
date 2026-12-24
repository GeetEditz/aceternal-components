"use client";

/*
  Questions: a long form, one question at a time. The answer you give flies up into a line of its own, and the lines
  together are the summary. Press one to change it. Self-contained: React only.
*/

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type Question = {
  id: string;
  /** The question itself. */
  ask: string;
  /** Short name, for the summary. */
  name: string;
  hint?: string;
  /** With options it is a choice, without them a text field. */
  options?: { id: string; label: string; note?: string }[];
  placeholder?: string;
  type?: "text" | "email" | "tel" | "url";
  autoComplete?: string;
  optional?: boolean;
  /** Return what is wrong, or nothing. */
  check?: (answer: string) => string | undefined | false;
  /** Asks it only when this is true. */
  when?: (answers: Record<string, string>) => boolean;
};

export type QuestionsProps = {
  questions: Question[];
  onDone: (answers: Record<string, string>) => void;
  /** Shown under the summary when everything has an answer. */
  children?: ReactNode;
  nextText?: string;
  skipText?: string;
  changeText?: string;
  ink?: string;
  paper?: string;
  accent?: string;
  accentInk?: string;
  wrong?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(.25,1.05,.3,1)";
const CSS = `
.qst{width:100%;font-size:17px;line-height:1.4}
.qst button{border:0;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.qst button:focus-visible,.qst input:focus-visible{outline:2.5px solid var(--qst-ring);outline-offset:2px}
.qst-line{display:grid;grid-template-columns:minmax(76px,.32fr) minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;min-height:54px;padding:6px 6px;background:none;color:inherit;border-radius:12px}
.qst-val{justify-self:start;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:550}
.qst-ask{padding:26px 6px 28px}
.qst-ask h3{margin:0;font-size:clamp(25px,6.4vw,32px);line-height:1.16;font-weight:600;letter-spacing:-.035em;text-wrap:balance;outline:0}
.qst-opts{display:grid;gap:8px;margin-top:22px}
.qst-opt{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 14px;min-height:58px;padding:8px 18px;border-radius:17px;color:inherit;transition:background-color .16s,scale .2s}
@media(hover:hover){.qst-opt:hover{background:var(--qst-hover)!important}}
.qst-opt:active{scale:.985}
.qst-form{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
.qst-form input{flex:1 1 200px;min-width:0;height:58px;box-sizing:border-box;padding:0 18px;border:0;border-radius:17px;color:inherit;font:inherit}
.qst-form input::placeholder{color:inherit;opacity:.58}
.qst-next{height:58px;padding:0 24px;border-radius:17px;font-weight:550!important}
.qst-steps{display:flex;gap:5px;margin:0 6px 10px}
.qst-steps i{flex:1;height:5px;border-radius:3px;overflow:hidden;position:relative}
.qst-steps i::after{content:"";position:absolute;inset:0;border-radius:3px;background:var(--qst-ring);transform:scaleX(var(--on));transform-origin:0 50%;transition:transform .5s ${EASE}}
@media(prefers-reduced-motion:reduce){.qst *,.qst *::after{transition:none!important}}
`;

export function Questions({ questions, onDone, children, nextText = "Next", skipText = "Skip", changeText = "Change", ink = "#111113", paper = "#ffffff", accent = "#1d3bff", accentInk = "#ffffff", wrong = "#d92d20", className, style }: QuestionsProps) {
  const root = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [now, setNow] = useState<string | null>(questions[0]?.id ?? null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const old = useRef<{ box: Map<string, DOMRect>; from: DOMRect | null; id: string | null; high: number } | null>(null);
  const field = useRef<HTMLInputElement>(null);

  const list = questions.filter((q) => !q.when || q.when(answers));
  const say = (q: Question, a: string) => q.options?.find((o) => o.id === a)?.label ?? a;

  const look = (from: Element | null, id: string | null) => {
    old.current = { box: new Map([...root.current!.querySelectorAll<HTMLElement>("[data-q]")].map((n) => [n.dataset.q!, n.getBoundingClientRect()])), from: from?.getBoundingClientRect() ?? null, id, high: root.current!.offsetHeight };
  };
  const answer = (q: Question, a: string, from: Element | null) => {
    look(from, q.id);
    const next = { ...answers, [q.id]: a };
    // Answers to questions that are no longer asked are dropped.
    for (const o of questions) if (o.when && !o.when(next)) delete next[o.id];
    setAnswers(next);
    setText("");
    setError("");
    const rest = questions.find((o) => (!o.when || o.when(next)) && next[o.id] === undefined);
    setNow(rest?.id ?? null);
    if (!rest) onDone(next);
  };
  const change = (q: Question) => {
    look(null, null);
    setText(q.options ? "" : (answers[q.id] ?? ""));
    setError("");
    setNow(q.id);
  };
  const send = (q: Question) => {
    const v = text.trim();
    const no = !v && !q.optional ? "Please fill this in" : v ? q.check?.(v) : "";
    if (no) {
      setError(no);
      field.current?.focus();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) field.current?.animate([0, -8, 7, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 });
      return;
    }
    answer(q, v, field.current);
  };

  useLayoutEffect(() => {
    const was = old.current;
    old.current = null;
    if (!was || !root.current) return;
    const block = root.current.querySelector<HTMLElement>(".qst-ask");
    (block?.querySelector<HTMLElement>("input") ?? block?.querySelector<HTMLElement>("h3") ?? root.current.querySelector<HTMLElement>("[data-end]"))?.focus({ preventScroll: true });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.current.querySelectorAll<HTMLElement>("[data-q]").forEach((n) => {
      const [a, b] = [was.box.get(n.dataset.q!), n.getBoundingClientRect()];
      if (a && Math.abs(a.top - b.top) > 0.5) n.animate([{ transform: `translateY(${a.top - b.top}px)` }, { transform: "none" }], { duration: 480, easing: EASE });
      if (a || n.dataset.q !== `l:${was.id}`) return;
      // The answer leaves the place where it was given.
      const v = n.querySelector<HTMLElement>(".qst-val")!;
      const [f, t] = [was.from, v.getBoundingClientRect()];
      if (f) v.animate([{ transform: `translate(${f.left + 18 - t.left}px, ${f.top + f.height / 2 - t.top - t.height / 2}px)` }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.3,1,.25,1)" });
      [...n.querySelectorAll(".qst-side")].forEach((s) => s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 180, fill: "backwards" }));
    });
    block?.animate([{ opacity: 0, transform: "translateY(46px)" }, { opacity: 1, transform: "none" }], { duration: 460, delay: 110, easing: EASE, fill: "backwards" });
    const high = root.current.offsetHeight;
    if (high !== was.high) root.current.animate([{ height: `${was.high}px` }, { height: `${high}px` }], { duration: 480, easing: EASE });
  }, [now, answers]);
  useEffect(() => {
    if (error) field.current?.setAttribute("aria-invalid", "true");
    else field.current?.removeAttribute("aria-invalid");
  }, [error]);

  const soft = (k: number) => `color-mix(in oklab, ${ink} ${k}%, ${paper})`;
  return (
    <div ref={root} className={`qst ${className ?? ""}`} style={{ color: ink, "--qst-ring": accent, "--qst-hover": soft(12), ...style } as CSSProperties}>
      <div className="qst-steps" role="img" aria-label={`${list.filter((q) => answers[q.id] !== undefined).length} of ${list.length} answered`}>
        {list.map((q) => <i key={q.id} style={{ background: soft(13), "--on": answers[q.id] === undefined ? 0 : 1 } as CSSProperties} />)}
      </div>
      {list.map((q) => {
        const a = answers[q.id];
        if (q.id !== now)
          return a === undefined ? null : (
            <button key={q.id} type="button" data-q={`l:${q.id}`} className="qst-line" onClick={() => change(q)} style={{ boxShadow: `0 1px 0 ${soft(11)}` }}>
              <span className="qst-side" style={{ color: soft(70) }}>{q.name}</span>
              <span className="qst-val" style={{ color: a ? ink : soft(62) }}>{a ? say(q, a) : "Skipped"}</span>
              <span className="qst-side" style={{ color: accent, fontSize: 16 }}>{changeText}</span>
            </button>
          );
        return (
          <div key={q.id} className="qst-ask" role="group" aria-labelledby={`qst-${q.id}`}>
            <h3 id={`qst-${q.id}`} tabIndex={-1}>{q.ask}</h3>
            {q.hint ? <p style={{ margin: "8px 0 0", color: soft(70) }}>{q.hint}</p> : null}
            {q.options ? (
              <div className="qst-opts">
                {q.options.map((o) => (
                  <button key={o.id} type="button" className="qst-opt" aria-pressed={a === o.id} onClick={(e) => answer(q, o.id, e.currentTarget)} style={{ background: soft(6), boxShadow: a === o.id ? `inset 0 0 0 2.5px ${accent}` : undefined }}>
                    <span style={{ fontWeight: 550 }}>{o.label}</span>
                    {o.note ? <span style={{ color: soft(70), fontSize: 16 }}>{o.note}</span> : null}
                  </button>
                ))}
              </div>
            ) : (
              <form
                className="qst-form"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  send(q);
                }}
              >
                <input ref={field} aria-labelledby={`qst-${q.id}`} aria-describedby={`qst-${q.id}e`} type={q.type ?? "text"} autoComplete={q.autoComplete} placeholder={q.placeholder} value={text} onChange={(e) => (setText(e.target.value), setError(""))} style={{ background: soft(6) }} />
                <button type="submit" className="qst-next" style={{ background: accent, color: accentInk }}>{q.optional && !text.trim() ? skipText : nextText}</button>
                <span id={`qst-${q.id}e`} role="alert" style={{ flexBasis: "100%", minHeight: 24, color: wrong, fontSize: 16 }}>{error}</span>
              </form>
            )}
          </div>
        );
      })}
      {now === null ? <div data-end tabIndex={-1} style={{ outline: 0, padding: "22px 6px 0" }}>{children}</div> : null}
      <style href="aceternal-questions" precedence="default">{CSS}</style>
    </div>
  );
}
