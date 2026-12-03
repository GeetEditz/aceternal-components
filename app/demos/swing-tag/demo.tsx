"use client";

import { useVariant } from "@/lib/use-variant";
import { SwingTag } from "@/registry/swing-tag/swing-tag";

const VARIANTS = ["default", "brass", "front", "row"] as const;

const mono = (size = 7.5, extra = {}) => ({ font: `500 ${size}px/1.5 ui-monospace, monospace`, letterSpacing: "0.16em", ...extra });

const Card = ({ k, title, sub, dark, w = 340 }: { k: string; title: string; sub: string; dark?: boolean; w?: number }) => (
  <div
    style={{ width: w }}
    className={`rounded-[20px] p-7 pb-24 ${dark ? "bg-[#1c1a17] text-[#f2ede4]" : "bg-white text-neutral-900"} shadow-[0_24px_50px_-28px_rgba(0,0,0,.5)]`}
  >
    <p className="font-mono text-[11px] tracking-[0.16em] uppercase opacity-50">{k}</p>
    <p className="mt-3 max-w-[11ch] text-3xl leading-[1.05] font-extrabold tracking-[-0.035em]">{title}</p>
    <p className="mt-3 max-w-[22ch] opacity-60">{sub}</p>
  </div>
);

const Watch = () => (
  <SwingTag
    label="Dress watch, $1,480"
    barcode="0 41280 00140"
    front={
      <>
        <span style={{ font: "600 10px/1 Georgia, serif", letterSpacing: "0.32em" }}>ACETERNAL</span>
        <span style={{ marginTop: 8, width: 28, borderTop: "1px solid currentColor", opacity: 0.4 }} />
        <span style={{ ...mono(), marginTop: 10, opacity: 0.7 }}>
          DRESS WATCH
          <br />
          STYLE 001-40 · STEEL
        </span>
        <span style={{ marginTop: 16, font: "400 25px/1 Georgia, serif", fontVariantNumeric: "tabular-nums" }}>$1,480</span>
        <span style={{ ...mono(7), marginTop: 6, opacity: 0.55 }}>INCL. VAT</span>
      </>
    }
    back={
      <span style={{ ...mono(7.5, { letterSpacing: "0.08em", lineHeight: 1.45 }), display: "grid", gap: 7, textAlign: "left", width: "100%" }}>
        <span style={{ letterSpacing: "0.22em", opacity: 0.6 }}>DETAILS</span>
        <span>CASE · 316L steel, 40 mm</span>
        <span>MOVEMENT · hand-wound</span>
        <span>STRAP · calf, 20 mm</span>
        <span>WATER · 30 m</span>
        <span style={{ marginTop: 8, opacity: 0.6 }}>Wipe with a dry cloth. Keep away from magnets.</span>
      </span>
    }
  >
    <Card k="Dress watch" title="Steel, white dial." sub="Small seconds, hand-wound, calf strap." />
  </SwingTag>
);

const Chocolate = () => (
  <SwingTag
    label="Dark chocolate, $9"
    paper="#d9c7a7"
    ink="#2a2016"
    cord="#5b4630"
    eyelet="brass"
    width={104}
    height={168}
    length={40}
    barcode="5 06021 00007"
    front={
      <>
        <span style={{ font: "italic 400 15px/1 Georgia, serif" }}>No. 7</span>
        <span style={{ ...mono(), marginTop: 10, opacity: 0.75 }}>
          70% CACAO
          <br />
          MALDON SALT
        </span>
        <span style={{ marginTop: 14, font: "400 24px/1 Georgia, serif" }}>$9</span>
      </>
    }
    back={<span style={{ ...mono(7.5, { letterSpacing: "0.08em" }), textAlign: "left" }}>Cacao, cane sugar, cocoa butter, salt. Keeps six months somewhere cool.</span>}
  >
    <Card dark k="Chocolate" title="Dark, salted." sub="A bar for the end of the day." />
  </SwingTag>
);

const Small = ({ k, title, price, paper, ink, cord }: { k: string; title: string; price: string; paper?: string; ink?: string; cord?: string }) => (
  <SwingTag
    label={`${title}, ${price}`}
    width={86}
    height={128}
    length={26}
    anchor={{ right: 24, top: 24 }}
    paper={paper}
    ink={ink}
    cord={cord}
    front={
      <>
        <span style={{ ...mono(7), opacity: 0.7 }}>{k.toUpperCase()}</span>
        <span style={{ marginTop: 12, font: "400 20px/1 Georgia, serif" }}>{price}</span>
      </>
    }
    back={<span style={{ ...mono(7, { letterSpacing: "0.08em" }) }}>Free returns within 30 days.</span>}
  >
    <Card w={250} k={k} title={title} sub="" />
  </SwingTag>
);

export function SwingTagDemo() {
  const v = useVariant(VARIANTS);
  if (!v) return <div className="min-h-dvh bg-[#f6f5f1]" />;
  return (
    <main className="flex min-h-dvh items-start justify-center bg-[#f6f5f1] px-6 pt-16 pb-48 text-neutral-900">
      {v === "default" ? <Watch /> : null}
      {v === "brass" ? <Chocolate /> : null}
      {v === "front" ? (
        <SwingTag
          label="Linen shirt, $120"
          paper="#f7f4ee"
          width={100}
          height={150}
          front={
            <>
              <span style={{ ...mono(7.5), opacity: 0.7 }}>LINEN SHIRT</span>
              <span style={{ ...mono(7), marginTop: 4, opacity: 0.5 }}>SIZE M</span>
              <span style={{ marginTop: 18, font: "400 24px/1 Georgia, serif" }}>$120</span>
            </>
          }
        >
          <Card k="Shirt" title="Washed linen." sub="Relaxed fit, mother-of-pearl buttons." />
        </SwingTag>
      ) : null}
      {v === "row" ? (
        <div className="flex flex-wrap justify-center gap-10">
          <Small k="Scarf" title="Merino." price="$85" />
          <Small k="Gloves" title="Deerskin." price="$140" paper="#d9c7a7" cord="#5b4630" />
          <Small k="Socks" title="Ribbed." price="$24" paper="#1f1d1a" ink="#efe9dd" cord="#8b8478" />
        </div>
      ) : null}
    </main>
  );
}
