import type { Metadata } from "next";

import { SentenceDemo } from "./demo";

export const metadata: Metadata = { title: "Sentence demo", robots: { index: false } };

export default function Page() {
  return <SentenceDemo />;
}
