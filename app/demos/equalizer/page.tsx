import type { Metadata } from "next";

import { EqualizerDemo } from "./demo";

export const metadata: Metadata = { title: "Equalizer demo", robots: { index: false } };

export default function Page() {
  return <EqualizerDemo />;
}
