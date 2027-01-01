import type { Metadata } from "next";

import { ChoiceDemo } from "./demo";

export const metadata: Metadata = { title: "Choice demo", robots: { index: false } };

export default function Page() {
  return <ChoiceDemo />;
}
