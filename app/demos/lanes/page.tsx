import type { Metadata } from "next";

import { LanesDemo } from "./demo";

export const metadata: Metadata = { title: "Lanes demo", robots: { index: false } };

export default function Page() {
  return <LanesDemo />;
}
