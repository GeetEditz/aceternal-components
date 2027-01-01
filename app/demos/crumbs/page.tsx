import type { Metadata } from "next";

import { CrumbsDemo } from "./demo";

export const metadata: Metadata = { title: "Crumbs demo", robots: { index: false } };

export default function Page() {
  return <CrumbsDemo />;
}
