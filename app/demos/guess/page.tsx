import type { Metadata } from "next";

import { GuessDemo } from "./demo";

export const metadata: Metadata = { title: "Guess demo", robots: { index: false } };

export default function Page() {
  return <GuessDemo />;
}
