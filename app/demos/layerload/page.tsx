import type { Metadata } from "next";

import { LayerLoadDemo } from "./demo";

export const metadata: Metadata = { title: "LayerLoad demo", robots: { index: false } };

export default function Page() {
  return <LayerLoadDemo />;
}
