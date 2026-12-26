import type { Metadata } from "next";

import { WordBankDemo } from "./demo";

export const metadata: Metadata = { title: "WordBank demo", robots: { index: false } };

export default function Page() {
  return <WordBankDemo />;
}
