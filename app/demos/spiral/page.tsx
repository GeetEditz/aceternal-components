import type { Metadata } from "next";

import { SpiralDemo } from "./demo";

export const metadata: Metadata = { title: "Spiral demo", robots: { index: false } };

export default function Page() {
  return <SpiralDemo />;
}
