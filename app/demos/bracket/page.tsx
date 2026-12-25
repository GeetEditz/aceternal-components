import type { Metadata } from "next";

import { BracketDemo } from "./demo";

export const metadata: Metadata = { title: "Bracket demo", robots: { index: false } };

export default function Page() {
  return <BracketDemo />;
}
