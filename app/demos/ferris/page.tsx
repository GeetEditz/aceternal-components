import type { Metadata } from "next";

import { FerrisDemo } from "./demo";

export const metadata: Metadata = { title: "Ferris demo", robots: { index: false } };

export default function Page() {
  return <FerrisDemo />;
}
