import type { Metadata } from "next";

import { TextSwapDemo } from "./demo";

export const metadata: Metadata = { title: "TextSwap demo", robots: { index: false } };

export default function Page() {
  return <TextSwapDemo />;
}
