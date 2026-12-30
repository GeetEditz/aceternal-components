import type { Metadata } from "next";

import { PeekDemo } from "./demo";

export const metadata: Metadata = { title: "Peek demo", robots: { index: false } };

export default function Page() {
  return <PeekDemo />;
}
