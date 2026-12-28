"use client";

/**
 * EmojiPicker: find an emoji by word, by group or by arrow key. The one you point at shows large, with its name, before you take it.
 *
 * The idea comes from Slack. This is an independent version of it.
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type EmojiGroup = { id: string; name: string; /** Each is an emoji, its name, and more words to find it by. */ items: [string, string, string?][] };

export type EmojiPickerProps = {
  onPick: (emoji: string, name: string) => void;
  /** What there is to choose from. Without it you get about 230 common ones. */
  groups?: EmojiGroup[];
  /** Hands and people are drawn in this skin tone, from 0 (yellow) to 5. */
  tone?: number;
  onTone?: (tone: number) => void;
  /** Emojis used lately, shown first. */
  recent?: string[];
  /** Height of the list in pixels. */
  height?: number;
  words?: { search: string; none: string; recent: string; idle: string };
  ink?: string;
  paper?: string;
  className?: string;
  style?: CSSProperties;
};

const CSS = `
.emj{box-sizing:border-box;width:100%;color:var(--emj-i);background:var(--emj-p);font-size:16px;line-height:1.35;letter-spacing:-.01em}
.emj *{box-sizing:border-box}
.emj p,.emj ul,.emj ol{margin:0;padding:0;list-style:none}
:where(.emj) button{font:inherit;letter-spacing:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.emj :focus-visible{outline:3px solid var(--emj-i);outline-offset:2px}
.emj{border-radius:24px;overflow:hidden;box-shadow:0 0 0 1px color-mix(in srgb,var(--emj-i) 11%,transparent),0 18px 50px #0000001f;container-type:inline-size;user-select:none;-webkit-user-select:none}
.emj-t{position:relative;display:flex;padding:6px 10px 0}.emj-t button{flex:1;min-width:0;height:46px;border:0;padding:0;background:none;cursor:pointer;display:grid;place-items:center;border-radius:12px;color:color-mix(in srgb,var(--emj-i) 58%,var(--emj-p));transition:color .2s}.emj-t button[aria-selected=true]{color:var(--emj-i)}.emj-t>i{position:absolute;bottom:0;left:10px;height:3px;border-radius:2px;background:var(--emj-i);transition:transform .35s cubic-bezier(.3,1.250,.4,1)}
.emj-s{position:relative;padding:12px 14px;border-top:1px solid color-mix(in srgb,var(--emj-i) 10%,var(--emj-p))}.emj-s svg{position:absolute;left:28px;top:25px;pointer-events:none}.emj-s input{width:100%;height:46px;padding:0 16px 0 44px;border:0;border-radius:14px;background:color-mix(in srgb,var(--emj-i) 7%,var(--emj-p));color:inherit;font:inherit;font-size:17px}.emj-s input::placeholder{color:color-mix(in srgb,var(--emj-i) 58%,var(--emj-p))}.emj-s input::-webkit-search-cancel-button{display:none}
.emj-l{position:relative;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:0 10px 10px;outline:none!important}.emj-l::-webkit-scrollbar{display:none}.emj-l h3{position:sticky;top:0;z-index:1;margin:0;padding:8px 6px;background:linear-gradient(var(--emj-p) 78%,transparent);font-size:15px;font-weight:600}.emj-g{display:grid;grid-template-columns:repeat(var(--c),1fr)}
.emj-g button{aspect-ratio:1;border:0;padding:0;background:none;border-radius:12px;font-size:clamp(24px,7cqw,29px)!important;line-height:1;cursor:pointer;display:grid;place-items:center;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif!important}.emj-g button>span{transition:transform .22s cubic-bezier(.3,1.800,.4,1)}.emj-g button[data-on]{background:var(--b)}.emj-g button[data-on]>span{transform:scale(1.160)}.emj-g button:active>span{transform:scale(.9)}
.emj-n{padding:34px 10px;text-align:center}
.emj-f{display:flex;align-items:center;gap:13px;height:70px;padding:0 12px 0 16px;border-top:1px solid color-mix(in srgb,var(--emj-i) 10%,var(--emj-p))}.emj-f>span{flex:none;width:44px;font-size:38px;line-height:1;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}.emj-f p{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600;font-size:17px}
.emj-o{display:flex;align-items:center;border-radius:16px;transition:background .2s}.emj-o[data-open]{background:color-mix(in srgb,var(--emj-i) 7%,var(--emj-p))}.emj-o button{width:44px;height:44px;border:0;padding:0;background:none;cursor:pointer;display:grid;place-items:center;border-radius:14px}.emj-o i{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1px #0002;transition:transform .2s}.emj-o button:hover i{transform:scale(1.200)}@container(max-width:400px){.emj-o[data-open] button{width:37px}.emj-f:has(.emj-o[data-open]) p{display:none}}
@media (prefers-reduced-motion:reduce){.emj,.emj *{transition:none!important;animation:none!important}}
`;

const read = (s: string) => s.split("\n").map((l) => { const [e, n, w] = l.split("|"); return [e!, n!, w] as [string, string, string?]; });
/* Hands and people end in a star, because they come in skin tones. */
const GROUPS: EmojiGroup[] = [
  { id: "faces", name: "Faces", items: read(`😀|grinning|happy smile
😃|big smile|happy
😄|smile|happy laugh
😁|beaming|grin teeth
😅|phew|sweat relief nervous
😂|tears of joy|laugh lol cry
🤣|rolling laughing|rofl lol
🙂|slight smile|ok
🙃|upside down|silly irony
😉|wink|joke
😊|blush|happy shy
😇|halo|angel innocent
🥰|in love|hearts love
😍|heart eyes|love wow
🤩|star struck|wow excited
😘|kiss|love
😋|yum|tasty food
😛|tongue|joke
🤪|zany|crazy silly
🤨|raised eyebrow|doubt hmm
🧐|monocle|inspect look
🤓|nerd|glasses clever
😎|cool|sunglasses
🥳|party|birthday celebrate
😏|smirk|sly
😒|unamused|meh
🙄|eye roll|annoyed
😬|grimace|awkward oops
😌|relieved|calm
😴|sleeping|tired night zzz
🤤|drooling|tasty want
😷|mask|sick ill
🤒|fever|sick ill
🤯|mind blown|wow explode
🥶|freezing|cold winter
🥵|hot|summer sweat
😕|confused|unsure
😟|worried|sad
😮|open mouth|wow surprised
😳|flushed|shy embarrassed
🥺|pleading|please sad
😢|crying|sad tear
😭|sobbing|sad cry
😱|screaming|scared fear
😤|huffing|proud angry
😡|angry|mad rage
🤔|thinking|hmm wonder
🤫|quiet|secret shh
🫠|melting|hot embarrassed
🫡|salute|yes respect
🤗|hug|thanks warm
💀|skull|dead lol
👻|ghost|boo halloween
🤖|robot|bot machine
👽|alien|space
💩|poo|bad`) },
  { id: "hands", name: "Hands and people", items: read(`👍*|thumbs up|yes ok like good plus one
👎*|thumbs down|no bad dislike
👌*|ok hand|perfect fine
✌️*|victory|peace two
🤞*|fingers crossed|luck hope
🤘*|rock on|horns metal
🤙*|call me|phone shaka
👈*|point left|this
👉*|point right|this
👆*|point up|above this
👇*|point down|below this
👋*|wave|hello bye hi
🙌*|raised hands|hooray praise
👏*|clap|applause bravo well done
🙏*|thank you|please pray
💪*|strong|muscle flex
✊*|fist|power
👊*|fist bump|punch
🤝|handshake|deal agree
✋*|raised hand|stop high five
🫶*|heart hands|love
✍️*|writing|note sign
💅*|nail polish|fabulous
🤷*|shrug|no idea dunno
🤦*|facepalm|oh no
🙋*|raising hand|question me
🏃*|running|late hurry fast
🚶*|walking|go
💃*|dancing|party
🧘*|meditating|calm yoga
🧑‍💻|at the computer|code work developer
👀|eyes|look see watch
🧠|brain|smart idea
👂*|ear|listen hear
👣|footprints|steps walk
👶*|baby|child
🫂|people hugging|support care`) },
  { id: "nature", name: "Animals and nature", items: read(`🐶|dog|puppy pet
🐱|cat|kitten pet
🐭|mouse|small
🐰|rabbit|bunny easter
🦊|fox|clever
🐻|bear|animal
🐼|panda|bear
🐸|frog|green
🐵|monkey|ape
🙈|see no evil|monkey shy
🐔|chicken|hen
🐧|penguin|cold
🦉|owl|night wise
🐴|horse|animal
🦄|unicorn|magic
🐝|bee|honey busy
🐛|bug|code error insect
🦋|butterfly|pretty
🐌|snail|slow
🐢|turtle|slow
🐙|octopus|sea
🐬|dolphin|sea
🐳|whale|sea
🌵|cactus|dry
🌲|tree|forest
🌱|seedling|grow plant new
🍀|four leaf clover|luck
🍁|maple leaf|autumn
🌸|blossom|spring flower
🌻|sunflower|summer
🌹|rose|flower love
🌍|earth|world globe
🌙|moon|night
⭐|star|favourite
🌈|rainbow|colour
☀️|sun|sunny weather
⛅|partly cloudy|weather
🌧️|rain|weather wet
⛈️|storm|weather thunder
❄️|snowflake|winter cold
🔥|fire|hot great lit
💧|drop|water
🌊|wave of water|sea ocean`) },
  { id: "food", name: "Food and drink", items: read(`🍎|apple|fruit red
🍋|lemon|sour fruit
🍌|banana|fruit
🍉|watermelon|summer fruit
🍓|strawberry|fruit
🍒|cherries|fruit
🥑|avocado|green
🍅|tomato|red
🥕|carrot|vegetable
🌽|corn|vegetable
🌶️|chilli|hot spicy
🍞|bread|bake
🥐|croissant|breakfast
🧀|cheese|food
🥚|egg|breakfast
🍔|burger|lunch
🍟|fries|chips
🍕|pizza|lunch
🌮|taco|lunch
🥗|salad|healthy
🍜|noodles|soup ramen
🍣|sushi|fish
🍪|cookie|biscuit
🎂|birthday cake|party
🍰|cake|slice
🍫|chocolate|sweet
🍿|popcorn|film cinema
🍩|doughnut|sweet
🍦|ice cream|summer
☕|coffee|hot morning break
🍵|tea|hot green
🥤|soft drink|cup straw
🍺|beer|drink
🍻|cheers|beer drink
🍷|wine|drink
🥂|clinking glasses|celebrate cheers`) },
  { id: "things", name: "Activities and things", items: read(`🎉|tada|party hooray celebrate
🎊|confetti|party
🎈|balloon|birthday
🎁|present|gift
🏆|trophy|win first
🥇|gold medal|win first
⚽|football|soccer sport
🏀|basketball|sport
🎾|tennis|sport
🎯|bullseye|goal target
🎮|video game|play
🎲|dice|game luck
🎨|palette|art design paint
🎬|clapper|film action
🎧|headphones|music
🎵|note|music song
🎸|guitar|music
📷|camera|photo
💻|laptop|computer work
📱|phone|mobile
💡|light bulb|idea
🔋|battery|power
🔍|magnifier|search find
🔒|lock|safe private
🔑|key|password
🔨|hammer|build tool
🛠️|tools|fix build
📦|package|ship box
📎|paperclip|attach
✏️|pencil|write edit
📌|pin|important
📅|calendar|date
📈|chart up|growth stats
📉|chart down|loss stats
📚|books|read learn
💰|money bag|cash
⏰|alarm clock|time wake
⏳|hourglass|wait time
🚀|rocket|launch ship fast
✈️|plane|travel flight
🚗|car|drive
🚲|bicycle|ride
🚂|train|travel
🏠|house|home
🏖️|beach|holiday summer
⛰️|mountain|hike`) },
  { id: "signs", name: "Signs", items: read(`❤️|red heart|love
🧡|orange heart|love
💛|yellow heart|love
💚|green heart|love
💙|blue heart|love
💜|purple heart|love
🖤|black heart|love
💔|broken heart|sad
💯|hundred|perfect full
✨|sparkles|new magic shine
⚡|lightning|fast power
💥|boom|crash
💬|speech bubble|comment talk
💤|zzz|sleep tired
✅|done|check yes tick
☑️|ticked box|check
❌|cross|no wrong
⚠️|warning|careful
🚫|forbidden|no stop
⛔|no entry|stop
❓|question mark|what
❗|exclamation mark|important
➕|plus|add
➡️|right arrow|next
⬅️|left arrow|back
🔁|repeat|again loop
🔔|bell|notify
🔕|no bell|mute
🔴|red circle|record stop
🟢|green circle|go online
🏁|finish flag|end race
🚩|red flag|warning`) },
];
const ICON: Record<string, string> = { recent: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.500l3 1.800", faces: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM8.500 14q3.500 3.600 7 0M9.200 9.500v.6M14.800 9.500v.6", hands: "M8 11V6.500a1.500 1.500 0 0 1 3 0V11V5a1.500 1.500 0 0 1 3 0v6V6.500a1.500 1.500 0 0 1 3 0V14a6 6 0 0 1-6 6c-3 0-4-1.500-6.500-6a1.500 1.500 0 0 1 2.500-1.500z", nature: "M12 20v-8M12 14C6 14 5 10 5 6c5 0 7 3 7 8zM12 12c0-4 2-6 7-6 0 4-2 6-7 6z", food: "M6 9h10v6a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM16 10.500h1.500a2.200 2.200 0 0 1 0 4.500H16M9 3.500v2.500M13 3.500v2.500", things: "M5 9h14v10H5zM4 6h16v3H4zM12 6v13M12 6C9 6 7.500 5 8 3.800S11 3.500 12 6c1-2.500 3.500-3.400 4-2.200S15 6 12 6z", signs: "M12 19.500C6 15.500 4 12.500 4 9.300A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 1.800c0 3.200-2 6.200-8 10.200z" };
const SKIN = ["", "\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"], SWATCH = ["#ffcc22", "#f7dece", "#f3d2a2", "#d5ab88", "#af7e57", "#7c533e"];
const TINT = ["#ffe08a", "#bfe8c8", "#c4dcff", "#f9c9dc", "#dccdfb", "#ffd0b0"];
const dress = (e: string, tone: number) => (e.endsWith("*") ? e.slice(0, -1).replace(tone ? "\ufe0f" : "\0", "") + SKIN[tone] : e);

export function EmojiPicker({ onPick, groups = GROUPS, tone = 0, onTone, recent = [], height = 300, words = { search: "Search", none: "Nothing found for", recent: "Used lately", idle: "Pick an emoji" }, ink = "#111113", paper = "#ffffff", className, style }: EmojiPickerProps) {
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [cols, setCols] = useState(8);
  const [on, setOn] = useState<number | null>(null);
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => { const o = new ResizeObserver(([e]) => setCols(Math.max(5, Math.min(12, Math.floor((e!.contentRect.width - 20) / 47))))); o.observe(root.current!); return () => o.disconnect(); }, []);
  const shown = useMemo(() => {
    const ask = q.trim().toLowerCase();
    if (ask) {
      // Names that begin with the word come first, then names that hold it, then the other words.
      const rank = (n: string, w = "") => (n.startsWith(ask) ? 0 : n.includes(` ${ask}`) ? 1 : ` ${w}`.includes(` ${ask}`) ? 2 : n.includes(ask) ? 3 : 9);
      return [{ id: "found", name: "", items: groups.flatMap((g) => g.items).map((it) => ({ it, r: rank(it[1], it[2]) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.it) }];
    }
    const all = groups.flatMap((g) => g.items), last = recent.map((e) => all.find((i) => dress(i[0], tone) === e || i[0].replace("*", "") === e)).filter((i) => i !== undefined);
    return last.length ? [{ id: "recent", name: words.recent, items: last.slice(0, cols * 2) }, ...groups] : groups;
  }, [q, groups, recent, tone, cols, words.recent]);
  const flat = useMemo(() => shown.flatMap((g) => g.items), [shown]);
  const now = on === null ? undefined : flat[on];
  const starts = shown.map((_, i) => shown.slice(0, i).reduce((a, g) => a + g.items.length, 0));
  const show = (i: number) => { setOn(i); requestAnimationFrame(() => { const el = list.current?.querySelector<HTMLElement>(`[data-i="${i}"]`), box = list.current; if (!el || !box) return; const r = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.top < b.top + 40) box.scrollTop += r.top - b.top - 40; if (r.bottom > b.bottom - 8) box.scrollTop += r.bottom - b.bottom + 8; }); };
  const take = (it?: [string, string, string?]) => { if (it) onPick(dress(it[0], tone), it[1]); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Enter") { e.preventDefault(); return take(flat[on ?? 0]); }
    if (e.key === "Escape" && q) { e.stopPropagation(); setQ(""); return setOn(null); }
    const inText = q && (e.key === "ArrowLeft" || e.key === "ArrowRight") && on === null;
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key) || inText || !flat.length) return;
    e.preventDefault();
    if (on === null) return show(0);
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") return show(Math.max(0, Math.min(flat.length - 1, on + (e.key === "ArrowRight" ? 1 : -1))));
    const g = starts.findLastIndex((s) => s <= on), col = (on - starts[g]!) % cols, n = shown[g]!.items.length, row = Math.floor((on - starts[g]!) / cols);
    if (e.key === "ArrowDown") { if ((row + 1) * cols < n) return show(starts[g]! + Math.min(n - 1, (row + 1) * cols + col)); if (shown[g + 1]) return show(starts[g + 1]! + Math.min(shown[g + 1]!.items.length - 1, col)); }
    else { if (row > 0) return show(on - cols); if (g > 0) { const m = shown[g - 1]!.items.length, base = Math.floor((m - 1) / cols) * cols; return show(starts[g - 1]! + Math.min(m - 1, base + col)); } setOn(null); }
  };
  const tabs = q ? [] : shown;
  const jump = (i: number) => { const el = list.current!.querySelector<HTMLElement>(`[data-g="${i}"]`)!; list.current!.scrollTo({ top: el.offsetTop, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
  return (
    <div ref={root} className={`emj${className ? ` ${className}` : ""}`} style={{ "--emj-i": ink, "--emj-p": paper, ...style } as CSSProperties} onKeyDown={(e) => { if ((e.target as HTMLElement).tagName === "INPUT") keys(e); }}>
      <style href="aceternal-emojipicker" precedence="default">{CSS}</style>
      <div className="emj-t" role="tablist" aria-label="Groups">
        {(tabs.length ? tabs : groups).map((g, i) => <button key={g.id} type="button" role="tab" aria-selected={!q && i === tab} aria-label={g.name} title={g.name} disabled={!!q} onClick={() => jump(i)}><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICON[g.id] ?? "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"} /></svg></button>)}
        {q ? null : <i style={{ width: `calc((100% - 20px)/${tabs.length})`, transform: `translateX(${tab * 100}%)` }} />}
      </div>
      <div className="emj-s"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" aria-hidden><circle cx="8.500" cy="8.500" r="6" /><path d="M13.500 13.500L18 18" /></svg><input type="search" value={q} placeholder={words.search} aria-label={words.search} autoComplete="off" spellCheck={false} onChange={(e) => { setQ(e.target.value); setOn(e.target.value.trim() ? 0 : null); setTab(0); if (list.current) list.current.scrollTop = 0; }} /></div>
      <div ref={list} className="emj-l" style={{ height, "--c": cols } as CSSProperties} onPointerLeave={() => setOn(null)} onScroll={(e) => { if (q) return; const box = e.currentTarget, heads = [...box.querySelectorAll<HTMLElement>("[data-g]")], end = box.scrollTop + box.clientHeight >= box.scrollHeight - 2; setTab(end ? heads.length - 1 : Math.max(0, heads.findLastIndex((h) => h.offsetTop <= box.scrollTop + 24))); }}>
        {q && !flat.length ? <p className="emj-n">{words.none} “{q}”</p> : null}
        {shown.map((g, gi) => (
          <div key={g.id} data-g={gi} style={{ paddingTop: q ? 4 : 0 }}>
            {g.name ? <h3>{g.name}</h3> : null}
            <div className="emj-g">{g.items.map((it, i) => { const k = starts[gi]! + i; return <button key={`${it[0]}${i}`} type="button" tabIndex={-1} data-i={k} data-on={k === on ? "" : undefined} aria-label={it[1]} style={{ "--b": TINT[k % 6] } as CSSProperties} onPointerMove={(e) => { if (e.pointerType === "mouse" && k !== on) setOn(k); }} onClick={() => { setOn(k); take(it); }}><span>{dress(it[0], tone)}</span></button>; })}</div>
          </div>
        ))}
      </div>
      <div className="emj-f">
        <span aria-hidden>{now ? dress(now[0], tone) : dress("👋*", tone)}</span><p aria-live="polite">{now ? now[1] : words.idle}</p>
        {onTone ? <div className="emj-o" role="group" aria-label="Skin tone" data-open={open ? "" : undefined}>{SWATCH.map((c, i) => (open || i === tone ? <button key={c} type="button" aria-label={`Skin tone ${i + 1}`} aria-pressed={i === tone} aria-expanded={open ? undefined : false} onClick={() => { if (open) onTone(i); setOpen(!open); }}><i style={{ background: c }} /></button> : null))}</div> : null}
      </div>
    </div>
  );
}
