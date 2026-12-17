import type { Metadata } from "next";

import { MosaicDemo } from "./demo";

export const metadata: Metadata = { title: "Mosaic demo", robots: { index: false } };

export default function Page() {
  return <MosaicDemo />;
}
