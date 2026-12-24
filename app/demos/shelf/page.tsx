import type { Metadata } from "next";

import { ShelfDemo } from "./demo";

export const metadata: Metadata = { title: "Shelf demo", robots: { index: false } };

export default function Page() {
  return <ShelfDemo />;
}
