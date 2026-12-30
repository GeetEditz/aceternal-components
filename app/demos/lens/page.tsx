import type { Metadata } from "next";

import { LensDemo } from "./demo";

export const metadata: Metadata = { title: "Lens demo", robots: { index: false } };

export default function Page() {
  return <LensDemo />;
}
