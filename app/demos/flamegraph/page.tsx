import type { Metadata } from "next";

import { FlameGraphDemo } from "./demo";

export const metadata: Metadata = { title: "FlameGraph demo", robots: { index: false } };

export default function Page() {
  return <FlameGraphDemo />;
}
