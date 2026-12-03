"use client";

import { useEffect, useState } from "react";

const WORDS = ["move.", "rise.", "curl.", "glide.", "land."];
const HOLD = 2400; // ms a word stays
const OUT = 450; // ms for the letters to flip away

/*
  "Components" rises in letter by letter; "that ___." cycles through verbs, each word's letters flipping
  up into place one at a time. Screen readers get the plain sentence; reduced motion shows the first word.
*/
export function HeroTitle() {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let out: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setLeaving(true);
      out = setTimeout(() => {
        setIndex((i) => (i + 1) % WORDS.length);
        setLeaving(false);
      }, OUT);
    }, HOLD + OUT);
    return () => {
      clearInterval(timer);
      clearTimeout(out);
    };
  }, []);

  const word = WORDS[index]!;
  return (
    <h1 className="mt-6 text-[clamp(3rem,9vw,8.5rem)] leading-[0.9] font-black tracking-[-0.055em]">
      <span className="sr-only">Components that move.</span>
      <span aria-hidden className="block">
        {[..."Components"].map((ch, i) => (
          <span key={i} className="hero-mask">
            <span className="hero-rise" style={{ animationDelay: `${120 + i * 45}ms` }}>
              {ch}
            </span>
          </span>
        ))}
      </span>
      <span aria-hidden className="block">
        <span className="hero-mask">
          <span className="hero-rise text-neutral-600" style={{ animationDelay: "560ms" }}>
            that
          </span>
        </span>{" "}
        <span key={word} className="hero-word" data-leaving={leaving || undefined}>
          {[...word].map((ch, i) => (
            <span key={i} className="hero-flip" style={{ animationDelay: `${(leaving ? i * 30 : 640 * (index === 0 ? 1 : 0) + i * 55)}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      </span>
    </h1>
  );
}
