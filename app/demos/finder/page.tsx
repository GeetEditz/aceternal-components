import type { Metadata } from "next";

import { FinderDemo } from "./demo";

export const metadata: Metadata = { title: "Finder demo", robots: { index: false } };

export default function Page() {
  return <FinderDemo />;
}
