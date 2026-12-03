/* Every published component, and what its docs page shows. Add an entry here (and in registry.json) per component. */

export const SITE = "https://components.aceternal.in";
export const REPO = "https://github.com/GeetEditz/aceternal-components";
export const MAIN_SITE = "https://www.aceternal.in";

export type Prop = { name: string; type: string; default: string; description: string };

export type Entry = {
  slug: string;
  title: string;
  /** One line for cards and share previews. */
  summary: string;
  /** A short paragraph for the docs page. */
  description: string;
  /** Source file, relative to the repo root (also listed in registry.json). */
  file: string;
  /** Where the component's file lands in a project after `shadcn add`. */
  importFrom: string;
  /** The full-page demo, embedded in the docs page. */
  demo: string;
  /** Released, YYYY-MM-DD. */
  added: string;
  tags: string[];
  usage: string;
  notes: string[];
  props: Prop[];
};

export const CATALOG: Entry[] = [
  {
    slug: "chapter-rail",
    title: "Chapter Rail",
    summary: "Section titles that rise up the screen edge as you scroll, with a ruler scrollbar.",
    description:
      "Sections still to come wait in a dim list in the bottom-right corner. As one scrolls in, its title lifts out, stands upright, travels up the right edge and curls letter by letter into a stack at the top right. Scrolling back plays it in reverse. Every title is a button that jumps to its section, and a ruler scrollbar on the far edge shows and scrubs the page position.",
    file: "registry/chapter-rail/chapter-rail.tsx",
    importFrom: "@/components/chapter-rail",
    demo: "/demos/chapter-rail/",
    added: "2026-12-03",
    tags: ["scroll", "navigation", "typography"],
    usage: `import { ChapterRail } from "@/components/chapter-rail";

export default function Page() {
  return (
    <>
      <ChapterRail />
      <main>
        <section data-chapter="Intro">…</section>
        <section data-chapter="Features">…</section>
        <section data-chapter="Pricing">…</section>
      </main>
    </>
  );
}`,
    notes: [
      "Tag each top-level section with data-chapter=\"Title\" in page order. The first one counts as already arrived, so make it the hero.",
      "Keep titles short (1 to 3 words) and aim for 4 to 8 chapters.",
      "React only: no Tailwind, CSS file or animation library. Works in Next.js (App Router and Pages) and Vite.",
      "Hidden below 1024px wide, and instant for visitors who prefer reduced motion.",
      "The default white with difference blending reads on dark and light sections alike.",
    ],
    props: [
      { name: "selector", type: "string", default: '"[data-chapter]"', description: "CSS selector for the sections." },
      { name: "getTitle", type: "(el: HTMLElement) => string", default: "data-chapter", description: "Read a section's title another way." },
      { name: "color", type: "string", default: '"#fff"', description: "Text and line colour." },
      { name: "blend", type: "CSS mix-blend-mode", default: '"difference"', description: 'Use "normal" with a fixed colour for a single theme.' },
      { name: "fontFamily", type: "string", default: '"inherit"', description: "Title font, e.g. a CSS variable." },
      { name: "fontWeight", type: "number", default: "900", description: "Title weight." },
      { name: "monoFamily", type: "string", default: "system mono", description: "Ruler numbers font." },
      { name: "sizeLarge", type: "number", default: "34", description: "The newest title, in px." },
      { name: "sizeSmall", type: "number", default: "15", description: "Passed and waiting titles, in px." },
      { name: "sizeColumn", type: "number", default: "19", description: "A title while it travels up the edge, in px." },
      { name: "top", type: "number", default: "84", description: "Stack distance from the top; clear your navbar." },
      { name: "bottom", type: "number", default: "28", description: "Waiting list distance from the bottom." },
      { name: "right", type: "number", default: "84", description: "Titles' distance from the right edge." },
      { name: "ruler", type: "boolean", default: "true", description: "Show the ruler scrollbar." },
      { name: "rulerWidth", type: "number", default: "56", description: "Ruler width, in px." },
      { name: "backdrop", type: "boolean", default: "true", description: "Blurred patches behind both corners." },
      { name: "minWidth", type: "number", default: "1024", description: "Hidden below this viewport width." },
      { name: "ease", type: "number", default: "0.12", description: "Smoothing per frame; lower glides more." },
      { name: "uppercase", type: "boolean", default: "true", description: "Show titles in capitals." },
      { name: "zIndex", type: "number", default: "40", description: "Stacking order; keep it under modals." },
    ],
  },
];

export const bySlug = (slug: string) => CATALOG.find((e) => e.slug === slug);
export const installUrl = (slug: string) => `${SITE}/r/${slug}.json`;
