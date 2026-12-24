import type { Metadata } from "next";

import { HueDemo } from "./demo";

export const metadata: Metadata = { title: "Hue demo", robots: { index: false } };

export default function Page() {
  return <HueDemo />;
}
