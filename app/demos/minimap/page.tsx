import type { Metadata } from "next";

import { MinimapDemo } from "./demo";

export const metadata: Metadata = { title: "Minimap demo", robots: { index: false } };

export default function Page() {
  return <MinimapDemo />;
}
