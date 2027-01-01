"use client";

import { useState, type ReactNode } from "react";

import { useVariant } from "@/lib/use-variant";
import { Treeline } from "@/registry/treeline/treeline";

const LAYERS = { sky: "/demos/treeline/sky.webp", hills: "/demos/treeline/hills.webp", trees: "/demos/treeline/trees.webp", front: "/demos/treeline/ferns.webp" };
/* Photographs: trees by Maksim Shutov, hills by Marian Florinel Condruz, ferns by Kevin Grieve, all from Unsplash. */
const CSS = `
.hlw{--ink:#17140f;--red:#c8311f;font-family:var(--font-geist-sans),system-ui,sans-serif;color:var(--ink);letter-spacing:-.014em;background:#f5f0e8}
.hlw button{font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer}
.hlw-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:clamp(14px,2.400vw,26px) clamp(16px,3.300vw,64px);font-size:16px;font-weight:560}
.hlw-bar>*{flex:1}.hlw-bar>:nth-child(2){flex:none}
.hlw-logo{display:flex;align-items:center;gap:9px;color:#fff;font-size:22px;font-weight:700;letter-spacing:-.035em}
.hlw-nav{display:flex;padding:5px;border-radius:13px;background:#fff;box-shadow:0 10px 30px -10px #1d3f7a59}
.hlw-nav button{height:38px;padding:0 17px;border:0;border-radius:9px;background:none;transition:background-color .2s}
.hlw-nav button:hover{background:#17140f0f}.hlw-nav button[aria-current]{background:var(--ink);color:#fff}
.hlw-go{display:flex;justify-content:flex-end}.hlw-go button,.hlw-dark{height:46px;padding:0 20px;border:0;border-radius:11px;background:var(--ink);color:#fff;font-weight:580}
.hlw .hlw-go button,.hlw .hlw-dark{color:#fff}
.hlw-card{display:grid;grid-template-columns:200px 1fr;height:640px;border-radius:20px;background:#fff;box-shadow:0 30px 80px -20px #10203f66;overflow:hidden;font-size:15px;line-height:1.35}
.hlw-side{padding:20px 15px;border-right:1px solid #17140f14}
.hlw-who{display:flex;gap:11px;align-items:center;padding-bottom:18px;margin-bottom:16px;border-bottom:1px solid #17140f14}
.hlw-who i{display:grid;place-items:center;width:38px;height:38px;border-radius:10px;background:var(--ink);color:#fff}
.hlw-side button{display:block;width:100%;height:36px;padding:0 12px;border:0;border-radius:9px;background:none;text-align:left}
.hlw-side button[aria-current]{background:#17140f0f;font-weight:600}
.hlw-main{min-width:0}.hlw-top{display:flex;align-items:center;gap:14px;padding:15px 22px;border-bottom:1px solid #17140f14}
.hlw-top div{flex:1}.hlw-top b,.hlw-box b{font-weight:620}.hlw small{display:block;font-size:13px;color:#5f5a51}
.hlw-top .hlw-dark{height:36px;padding:0 15px;border-radius:9px;font-size:14px}
.hlw-grid{display:grid;grid-template-columns:1fr 1.720fr 1fr;gap:16px;padding:20px 22px;align-items:start}
.hlw-col{display:grid;gap:16px;min-width:0}.hlw-box{min-width:0;padding:17px 19px;border:1px solid #17140f1a;border-radius:14px}
.hlw-box strong{display:block;margin:10px 0 7px;font-size:34px;line-height:1;font-weight:660;letter-spacing:-.045em;white-space:nowrap}
.hlw-box em{font-style:normal;font-size:13px;color:var(--red)}
.hlw-tabs{display:grid;grid-template-columns:repeat(3,1fr);margin:13px 0 4px;padding:3px;border-radius:9px;background:#17140f0f}
.hlw-tabs button{height:31px;border:0;border-radius:7px;background:none;font-size:14px;color:#5f5a51}.hlw-tabs button[aria-pressed=true]{background:#fff;color:var(--ink);font-weight:600;box-shadow:0 1px 3px #0000001f}
.hlw-note{display:flex;gap:13px;padding:13px 0;border-top:1px solid #17140f14}.hlw-note:first-of-type{border:0}
.hlw-note>i{flex:none;width:34px;height:34px;border-radius:9px;background:#c8311f1f}.hlw-note span{flex:1;min-width:0}
.hlw-next{padding:clamp(70px,10vw,150px) clamp(20px,6vw,110px);}
.hlw-next h2{margin:0;font-size:clamp(38px,6.200vw,92px);line-height:1;font-weight:680;letter-spacing:-.055em;text-wrap:balance;max-width:13em}
.hlw-next div{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:28px 48px;margin-top:clamp(40px,6vw,84px)}
.hlw-next h3{margin:0 0 8px;font-size:21px;font-weight:640;letter-spacing:-.028em}.hlw-next p{margin:0;font-size:17px;line-height:1.5;color:#4d483f}
.hlw-foot{display:flex;justify-content:space-between;gap:20px;padding:clamp(14px,2.400vw,26px) clamp(16px,3.300vw,64px);color:#fff;font-size:14px;text-shadow:0 1px 8px #1d3f7a80}
@media (max-width:1100px){.hlw-card{grid-template-columns:1fr}.hlw-side{display:none}.hlw-grid{grid-template-columns:1fr 1.600fr}.hlw-col:last-child{display:none}}
@media (max-width:820px){.hlw-nav{display:none}}
@media (max-width:700px){.hlw-grid{grid-template-columns:1fr;padding:14px}.hlw-top{padding:13px 16px}.hlw-col:first-child{grid-template-columns:1fr 1fr;gap:12px}.hlw-box{padding:14px}.hlw-box strong{font-size:28px}}
`;
const Hut = ({ size = 22 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2.500 22 20.500h-6.800V15a3.200 3.200 0 0 0-6.400 0v5.500H2z" /></svg>;
const NOTES = [
  [["The stove is swept", "2 h", "Dry birch in the box, more behind the door."], ["Path cleared at the stream", "Today", "Mind the third stone, it still turns."], ["Milk and eggs at the gate", "Today", "Ada leaves them before eight."]],
  [["Owl in the north oak", "Mon", "Best heard from the bed under the roof."], ["New lamp in the kitchen", "Sun", "The old one is on the porch now."], ["First frost", "Sat", "Close the tap outside at night."]],
  [["Roof done", "Sep", "Forty new shingles, still pale."], ["Apples", "Sep", "Help yourself, they only fall."], ["Swallows gone", "Aug", "The porch is yours again."]],
];
const Num = ({ name, n, more }: { name: string; n: ReactNode; more: string }) => <div className="hlw-box">{name}<strong>{n}</strong><em>{more}</em></div>;

function Card() {
  const [tab, setTab] = useState(0), [side, setSide] = useState(0);
  return (
    <div className="hlw-card">
      <div className="hlw-side">
        <div className="hlw-who"><i><Hut size={20} /></i><span><b style={{ fontWeight: 620 }}>Hut nine</b><small>Under the red oak</small></span></div>
        {["Your stay", "The way there", "Firewood", "Weather", "House rules"].map((l, i) => <button key={l} type="button" aria-current={i === side || undefined} onClick={() => setSide(i)}>{l}</button>)}
      </div>
      <div className="hlw-main">
        <div className="hlw-top"><div><b>Your week in October</b><small>Monday 12 to Sunday 18, two people</small></div><button type="button" className="hlw-dark">Get the key</button></div>
        <div className="hlw-grid">
          <div className="hlw-col"><Num name="Leaves still up" n="71%" more="Best on Thursday" /><Num name="Dry firewood" n="9 nights" more="Two more than you need" /></div>
          <div className="hlw-box">
            <b>From the keeper</b>
            <div className="hlw-tabs">{["Today", "This week", "Earlier"].map((l, i) => <button key={l} type="button" aria-pressed={i === tab} onClick={() => setTab(i)}>{l}</button>)}</div>
            {NOTES[tab]!.map(([t, w, d]) => <div key={t} className="hlw-note"><i /><span><b>{t}</b><small>{d}</small></span><small>{w}</small></div>)}
          </div>
          <div className="hlw-col"><Num name="Tonight" n="4 °C" more="Clear, take a hat" /><Num name="Next neighbour" n="2.1 km" more="And that is Ada" /></div>
        </div>
      </div>
    </div>
  );
}

const Bar = () => {
  const [at, setAt] = useState(0);
  return (
    <div className="hlw-bar">
      <span className="hlw-logo"><Hut />Hollow</span>
      <nav className="hlw-nav" aria-label="Hollow">{["The huts", "Getting here", "Seasons", "Prices"].map((l, i) => <button key={l} type="button" aria-current={i === at ? "page" : undefined} onClick={() => setAt(i)}>{l}</button>)}</nav>
      <span className="hlw-go"><button type="button">Find a week</button></span>
    </div>
  );
};
const More = () => (
  <section className="hlw-next">
    <h2>Twelve huts, one valley, nobody else.</h2>
    <div>{[["A stove and a bed", "And a table by the window. That is the whole list, and nobody has missed the rest of it."], ["An hour on foot", "The road ends at the mill. From there it is a path, a stream and a gate."], ["Kept by Ada", "She lights the stove before you come, and tells you which way the deer went."]].map(([t, d]) => <article key={t}><h3>{t}</h3><p>{d}</p></article>)}</div>
  </section>
);
const Foot = () => <div className="hlw-foot"><span>Hollow, 2027</span><span>Photographs: Shutov, Condruz, Grieve</span></div>;

const VARIANTS = ["default", "end", "word", "colour"] as const;

export function TreelineDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return null;
  return (
    <main className="hlw">
      <style>{CSS}</style>
      {v === "default" ? <Treeline title="hollow" layers={LAYERS} bar={<Bar />}><Card /></Treeline> : null}
      {v === "word" ? <Treeline title="autumn" layers={LAYERS} /> : null}
      {v === "colour" ? <Treeline title="october" layers={LAYERS} from="#fff3d0" to="#ff9a3d" bar={<Bar />}><Card /></Treeline> : null}
      <More />
      {v === "default" || v === "end" ? <Treeline way="up" title="hollow" layers={LAYERS} length={0.8} bar={<Foot />} /> : null}
    </main>
  );
}
