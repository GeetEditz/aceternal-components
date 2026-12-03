"use client";

import { useEffect, useState } from "react";

/* "On this page": links to the page's sections, with the one being read highlighted. */
export function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const onScroll = () => {
      let current = items[0]?.id;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.3) current = id;
      }
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [items]);
  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">On this page</p>
      <ul className="mt-3 space-y-1 border-l border-white/10">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className={`-ml-px block border-l py-1 pl-3 transition-colors ${
                active === i.id ? "border-white text-white" : "border-transparent text-neutral-500 hover:text-neutral-200"
              }`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
