"use client";

/*
  Keyboard: the shortcuts of your app on a keyboard that listens. Hold a modifier, on the real one or on the screen,
  and every key that does something with it lights up and says what. Press a line in the list to see its keys go down.
  The idea started with the keyboard on Raycast's website; the lit-up keys are our own. Self-contained: React only.
*/

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type Shortcut = {
  id: string;
  /** Codes as the browser gives them: "KeyK", "Digit1", "Enter". "Mod" is Command on a Mac and Ctrl elsewhere. */
  keys: string[];
  /** What it does, in a word or two. It has to fit on a key. */
  label: string;
  /** Colour of its key. */
  color?: string;
};

export type KeyboardProps = {
  shortcuts: Shortcut[];
  /** Whose keyboard is drawn. Looks at the visitor's computer if you leave it out. */
  system?: "mac" | "windows";
  onShortcut?: (shortcut: Shortcut) => void;
  /** Shows the list under the keyboard. */
  list?: boolean;
  label?: string;
  accent?: string;
  ink?: string;
  /** Colour of the keys. */
  paper?: string;
  /** Colour under the keys. */
  deck?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.kbd{color:var(--kbd-i);container-type:inline-size}
.kbd-deck{background:var(--kbd-d);border-radius:clamp(10px,2.200cqw,24px);padding:clamp(6px,1.400cqw,16px);display:grid;gap:clamp(2px,.55cqw,6px);user-select:none;-webkit-user-select:none}
.kbd-row{display:flex;gap:clamp(2px,.55cqw,6px)}
.kbd-key{all:unset;box-sizing:border-box;position:relative;flex:var(--kbd-n) 1 0;min-width:0;height:clamp(24px,6.300cqw,68px);border-radius:clamp(4px,.85cqw,10px);background:var(--kbd-p);box-shadow:0 clamp(1px,.35cqw,4px) 0 color-mix(in srgb,var(--kbd-i) 24%,var(--kbd-d));padding:clamp(2px,.7cqw,8px) clamp(2px,.8cqw,9px);display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;font-size:clamp(9px,1.550cqw,17px);font-weight:500;line-height:1.1;cursor:pointer;transition:transform .16s cubic-bezier(.2,.9,.3,1),box-shadow .16s cubic-bezier(.2,.9,.3,1),background-color .18s,color .18s,opacity .18s;transition-delay:var(--kbd-w,0s);-webkit-tap-highlight-color:transparent}
.kbd-key[data-mute]{opacity:.42}
.kbd-key[data-lit]{background:var(--kbd-c);color:var(--kbd-t)}
.kbd-key[data-down]{transform:translateY(clamp(1px,.35cqw,4px));box-shadow:0 0 0 color-mix(in srgb,var(--kbd-i) 24%,var(--kbd-d));transition-delay:0s}
.kbd-key[data-down]:not([data-lit]){background:var(--kbd-i);color:var(--kbd-p)}
.kbd-key small{font-size:clamp(8px,1.150cqw,13px);font-weight:600;line-height:1.05;letter-spacing:-.01em;overflow-wrap:anywhere;opacity:0;transform:translateY(5px);transition:opacity .18s,transform .3s cubic-bezier(.2,.9,.25,1);transition-delay:var(--kbd-w,0s)}
.kbd-key[data-lit] small{opacity:1;transform:none}
.kbd-key:focus-visible{outline:3px solid var(--kbd-i);outline-offset:2px;z-index:1}
.kbd-half{flex:var(--kbd-n) 1 0;min-width:0;display:grid;gap:clamp(1px,.3cqw,3px)}
.kbd-half .kbd-key{height:auto;padding:0;align-items:center;justify-content:center;font-size:clamp(7px,1.100cqw,12px)}
.kbd-list{list-style:none;margin:28px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:2px 28px}
.kbd-list button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:48px;cursor:pointer;font-size:16px;-webkit-tap-highlight-color:transparent}
.kbd-list button>span{flex:1;transition:transform .35s cubic-bezier(.2,.9,.25,1)}
.kbd-list button:hover>span,.kbd-list [data-on]>span{transform:translateX(6px)}
.kbd-list [data-on]{font-weight:600}
.kbd-list button:focus-visible{outline:3px solid var(--kbd-i);border-radius:8px}
.kbd-list kbd{all:unset;box-sizing:border-box;min-width:28px;height:28px;padding:0 7px;border-radius:7px;display:inline-grid;place-items:center;font-size:14px;font-weight:500;background:color-mix(in srgb,var(--kbd-i) 9%,transparent);transition:background-color .18s,color .18s;margin-left:4px}
.kbd-list [data-on] kbd{background:var(--kbd-c);color:var(--kbd-t)}
@container (max-width:560px){.kbd-key small{display:none}.kbd-key{align-items:center;justify-content:center;padding:0;height:40px}}
.kbd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){.kbd *{transition-duration:.01s!important;transition-delay:0s!important}}
`;

type Key = [code: string, name: string, wide?: number];
const L = (s: string): Key[] => [...s].map((c) => [`Key${c}`, c]);
const D = (s: string): Key[] => [...s].map((c) => [`Digit${c}`, c]);
const TOP: Key[][] = [
  [["Backquote", "`"], ...D("1234567890"), ["Minus", "-"], ["Equal", "="], ["Backspace", "⌫", 2]],
  [["Tab", "⇥", 1.5], ...L("QWERTYUIOP"), ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5]],
  [["CapsLock", "⇪", 1.75], ...L("ASDFGHJKL"), ["Semicolon", ";"], ["Quote", "'"], ["Enter", "↵", 2.25]],
  [["ShiftLeft", "⇧", 2.25], ...L("ZXCVBNM"), ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "⇧", 2.75]],
];
const LAST: Record<"mac" | "windows", Key[]> = {
  mac: [["ControlLeft", "⌃", 1.25], ["AltLeft", "⌥", 1.25], ["MetaLeft", "⌘", 1.5], ["Space", "", 6], ["MetaRight", "⌘", 1.5], ["AltRight", "⌥", 1.25]],
  windows: [["ControlLeft", "Ctrl", 1.5], ["MetaLeft", "Win", 1.25], ["AltLeft", "Alt", 1.25], ["Space", "", 6], ["AltRight", "Alt", 1.25], ["ControlRight", "Ctrl", 1.5]],
};
const ARROWS: Record<string, string> = { ArrowLeft: "←", ArrowUp: "↑", ArrowDown: "↓", ArrowRight: "→" };
const MODS = ["Control", "Alt", "Shift", "Meta"];
const base = (code: string) => code.replace(/^(Control|Alt|Shift|Meta)(Left|Right)$/, "$1");
/** Black or white, whichever reads better on the colour. */
const on = (hex: string) => {
  const m = /^#([\da-f]{6})$/i.exec(hex);
  if (!m) return "#ffffff";
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(m[1]!.slice(i, i + 2), 16) / 255) ** 2.2);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.3 ? "#0c0c0e" : "#ffffff";
};

export function Keyboard({ shortcuts, system, onShortcut, list = true, label = "Keyboard shortcuts", accent = "#1f3bff", ink = "#0c0c0e", paper = "#ffffff", deck = "#e4e4e8", className, style }: KeyboardProps) {
  const [guess, setGuess] = useState<"mac" | "windows">("mac");
  useEffect(() => setGuess(/Mac|iPhone|iPad/.test(navigator.userAgent) ? "mac" : "windows"), []);
  const sys = system ?? guess;
  /** Keys that are down: really pressed, latched on the screen, or shown by the list. */
  const [real, setReal] = useState<string[]>([]);
  const [latch, setLatch] = useState<string[]>([]);
  const [shown, setShown] = useState<{ id: string; keys: string[] } | null>(null);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const all = useMemo(() => shortcuts.map((s) => ({ ...s, codes: s.keys.map((k) => (k === "Mod" ? (sys === "mac" ? "Meta" : "Control") : k)) })), [shortcuts, sys]);
  const down = useMemo(() => new Set(shown ? shown.keys : [...real, ...latch]), [real, latch, shown]);
  const held = MODS.filter((m) => down.has(m));
  /** What each key does with the modifiers that are held now. */
  const does = useMemo(() => {
    const map = new Map<string, (typeof all)[number]>();
    if (!held.length) return map;
    for (const s of all) {
      const mods = s.codes.filter((c) => MODS.includes(c));
      if (mods.length === held.length && mods.every((m) => held.includes(m))) for (const c of s.codes) if (!MODS.includes(c)) map.set(c, s);
    }
    return map;
  }, [all, held.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const fire = useCallback(
    (keys: string[]) => {
      const hit = all.find((s) => s.codes.length === keys.length && s.codes.every((c) => keys.includes(c)));
      if (!hit) return false;
      setSaid(hit.label);
      onShortcut?.(shortcuts.find((s) => s.id === hit.id)!);
      return true;
    },
    [all, onShortcut, shortcuts],
  );

  // Listens to the real keyboard while it is on the screen. Takes a shortcut from the browser only while it has the focus.
  const latest = useRef({ fire, latch });
  latest.current = { fire, latch };
  useEffect(() => {
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      seen = e!.isIntersecting;
      if (!seen) setReal([]);
    }, { threshold: 0.3 });
    io.observe(root.current!);
    const typing = (e: KeyboardEvent) => (e.target as Element).closest?.("input,textarea,select,[contenteditable]");
    const press = (e: KeyboardEvent) => {
      if (!seen || e.repeat || typing(e)) return;
      const code = base(e.code);
      const inside = root.current!.contains(document.activeElement);
      stop();
      setReal((r) => {
        // The browser says which modifiers are down, so one that was let go elsewhere never sticks.
        const mods = [e.ctrlKey && "Control", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta"].filter(Boolean) as string[];
        return [...new Set([...r.filter((c) => !MODS.includes(c)), ...mods, code])];
      });
      const keys = [...new Set([e.ctrlKey && "Control", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta", ...latest.current.latch, code].filter(Boolean) as string[])];
      if (inside && (code === "Tab" || ((code === "Enter" || code === "Space") && keys.length === 1))) return;
      if (latest.current.fire(keys) && inside) e.preventDefault();
    };
    const lift = (e: KeyboardEvent) => {
      const code = base(e.code);
      // A Mac does not report letters let go while Command is down.
      setReal((r) => (code === "Meta" ? [] : r.filter((c) => c !== code)));
    };
    const clear = () => setReal([]);
    addEventListener("keydown", press);
    addEventListener("keyup", lift);
    addEventListener("blur", clear);
    return () => {
      io.disconnect();
      removeEventListener("keydown", press);
      removeEventListener("keyup", lift);
      removeEventListener("blur", clear);
      stop();
    };
  }, []);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setShown(null);
  };
  /** Presses the keys of a shortcut one after another, then lets go. */
  const play = (s: (typeof all)[number]) => {
    stop();
    setLatch([]);
    const after = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    s.codes.forEach((_, i) => after(i * 190, () => setShown({ id: s.id, keys: s.codes.slice(0, i + 1) })));
    after(s.codes.length * 190, () => {
      setSaid(s.label);
      onShortcut?.(shortcuts.find((x) => x.id === s.id)!);
    });
    after(s.codes.length * 190 + 1300, () => setShown(null));
  };
  const tap = (code: string) => {
    stop();
    if (MODS.includes(code)) return setLatch((l) => (l.includes(code) ? l.filter((c) => c !== code) : [...l, code]));
    const keys = [...latch, code];
    fire(keys);
    setReal([code]);
    timers.current.push(window.setTimeout(() => setReal([]), 180));
  };

  const name = (code: string) => {
    if (code in ARROWS) return ARROWS[code]!;
    const k = [...TOP.flat(), ...LAST[sys]].find(([c]) => base(c) === code);
    return code === "Space" ? "Space" : (k?.[1] ?? code);
  };
  const cap = ([code, text, wide = 1]: Key, i: number, half = false) => {
    const b = base(code);
    const s = does.get(b);
    const isDown = down.has(b);
    const c = s?.color ?? accent;
    return (
      <button
        key={code}
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="kbd-key"
        data-lit={s ? "" : undefined}
        data-down={isDown ? "" : undefined}
        data-mute={held.length && !s && !isDown ? "" : undefined}
        style={{ "--kbd-n": wide, "--kbd-c": c, "--kbd-t": on(c), "--kbd-w": s && !isDown ? `${i * 14}ms` : undefined } as CSSProperties}
        onClick={() => tap(b)}
      >
        <span>{text}</span>
        {!half && <small>{s?.label}</small>}
      </button>
    );
  };

  return (
    <div ref={root} role="group" aria-label={label} className={`kbd ${className ?? ""}`} style={{ "--kbd-i": ink, "--kbd-p": paper, "--kbd-d": deck, ...style } as CSSProperties}>
      <style href="aceternal-keyboard" precedence="default">
        {CSS}
      </style>
      <div className="kbd-deck">
        {TOP.map((row, r) => (
          <div key={r} className="kbd-row">
            {row.map((k, i) => cap(k, i + r))}
          </div>
        ))}
        <div className="kbd-row">
          {LAST[sys].map((k, i) => cap(k, i + 4))}
          {cap(["ArrowLeft", "←", 0.75], 12)}
          <span className="kbd-half" style={{ "--kbd-n": 0.75 } as CSSProperties}>
            {cap(["ArrowUp", "↑", 1], 13, true)}
            {cap(["ArrowDown", "↓", 1], 13, true)}
          </span>
          {cap(["ArrowRight", "→", 0.75], 14)}
        </div>
      </div>
      {list && (
        <ul className="kbd-list">
          {all.map((s) => {
            const c = s.color ?? accent;
            const lit = s.codes.every((k) => down.has(k));
            return (
              <li key={s.id}>
                <button type="button" data-on={lit || shown?.id === s.id ? "" : undefined} style={{ "--kbd-c": c, "--kbd-t": on(c) } as CSSProperties} onClick={() => play(s)}>
                  <span>{s.label}</span>
                  <span style={{ flex: "none", transform: "none" }}>
                    {s.codes.map((k) => (
                      <kbd key={k}>{name(k)}</kbd>
                    ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <span className="kbd-sr" aria-live="polite">
        {said}
      </span>
    </div>
  );
}
