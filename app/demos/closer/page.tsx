import type { Metadata } from "next";

import { CloserDemo } from "./demo";

export const metadata: Metadata = { title: "Closer demo", robots: { index: false } };

export default function Page() {
  return <CloserDemo />;
}
