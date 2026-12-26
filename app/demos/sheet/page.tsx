import type { Metadata } from "next";

import { SheetDemo } from "./demo";

export const metadata: Metadata = { title: "Sheet demo", robots: { index: false } };

export default function Page() {
  return <SheetDemo />;
}
