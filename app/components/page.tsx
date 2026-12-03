import type { Metadata } from "next";

import { Gallery } from "@/components/gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Components",
  description: "Every Aceternal component with a live preview. Free and open source, installed with one shadcn command.",
  alternates: { canonical: "/components/" },
};

export default function ComponentsPage() {
  return (
    <>
      <SiteHeader />
      <Gallery />
      <SiteFooter />
    </>
  );
}
