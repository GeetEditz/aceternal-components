import type { Metadata } from "next";

import { TagsDemo } from "./demo";

export const metadata: Metadata = { title: "Tags demo", robots: { index: false } };

export default function Page() {
  return <TagsDemo />;
}
