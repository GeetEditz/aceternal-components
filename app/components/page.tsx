import type { Metadata } from "next";

import { Gallery } from "@/components/gallery";
import { ChapterRail } from "@/registry/chapter-rail/chapter-rail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Every Aceternal component with a live preview. Free and open source, installed with one shadcn command.",
  alternates: { canonical: "/components/" },
};

export default function ComponentsPage() {
  return (
    <>
      {/* Our signature scrollbar: Chapter Rail's ruler on the right edge. */}
      <ChapterRail backdrop={false} monoFamily="var(--font-geist-mono)" />
      <SiteHeader />
      <Gallery />
      <SiteFooter />
    </>
  );
}
