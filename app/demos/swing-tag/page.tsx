import type { Metadata } from "next";

import { SwingTagDemo } from "./demo";

export const metadata: Metadata = { title: "Swing Tag demo", robots: { index: false } };

export default function Page() {
  return <SwingTagDemo />;
}
