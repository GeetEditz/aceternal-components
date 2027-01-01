import type { Metadata } from "next";

import { SwatchesDemo } from "./demo";

export const metadata: Metadata = { title: "Swatches demo", robots: { index: false } };

export default function Page() {
  return <SwatchesDemo />;
}
