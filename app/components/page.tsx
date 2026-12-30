import type { Metadata } from "next";

import { Gallery } from "@/components/gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATALOG, CATEGORIES, HOW_MANY, NEW } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Components",
  description: "Every Aceternal component with a live preview. Free and open source, installed with one shadcn command.",
  alternates: { canonical: "/components/" },
};

// Only what the cards show and the search reads, so that the whole catalog is not sent along.
const ITEMS = CATALOG.map((e, i) => ({
  slug: e.slug,
  title: e.title,
  category: e.category,
  no: i + 1,
  isNew: i >= CATALOG.length - NEW,
  demo: `${e.demo}?variant=${e.examples[0]?.id ?? "default"}`,
  words: [e.title, e.summary, e.category, ...e.tags].join("\n").toLowerCase(),
}));

export default function ComponentsPage() {
  return (
    <>
      <SiteHeader />
      <Gallery items={ITEMS} categories={CATEGORIES} total={HOW_MANY} />
      <SiteFooter />
    </>
  );
}
