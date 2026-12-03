import type { Metadata } from "next";

import { ChapterRailDemo } from "./demo";

export const metadata: Metadata = { title: "Chapter Rail demo", robots: { index: false } };

export default function Page() {
  return <ChapterRailDemo />;
}
