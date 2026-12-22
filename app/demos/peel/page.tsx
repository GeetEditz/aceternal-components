import type { Metadata } from "next";

import { PeelDemo } from "./demo";

export const metadata: Metadata = { title: "Peel demo", robots: { index: false } };

export default function Page() {
  return <PeelDemo />;
}
