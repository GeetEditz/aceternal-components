import type { Metadata } from "next";

import { RebuildDemo } from "./demo";

export const metadata: Metadata = { title: "Rebuild demo", robots: { index: false } };

export default function Page() {
  return <RebuildDemo />;
}
