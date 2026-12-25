import type { Metadata } from "next";

import { SwipeRowDemo } from "./demo";

export const metadata: Metadata = { title: "SwipeRow demo", robots: { index: false } };

export default function Page() {
  return <SwipeRowDemo />;
}
