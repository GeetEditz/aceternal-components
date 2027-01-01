import type { Metadata } from "next";

import { HintDemo } from "./demo";

export const metadata: Metadata = { title: "Hint demo", robots: { index: false } };

export default function Page() {
  return <HintDemo />;
}
