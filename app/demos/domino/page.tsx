import type { Metadata } from "next";

import { DominoDemo } from "./demo";

export const metadata: Metadata = { title: "Domino demo", robots: { index: false } };

export default function Page() {
  return <DominoDemo />;
}
