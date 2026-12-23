import type { Metadata } from "next";

import { SortableDemo } from "./demo";

export const metadata: Metadata = { title: "Sortable demo", robots: { index: false } };

export default function Page() {
  return <SortableDemo />;
}
