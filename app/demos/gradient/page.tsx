import type { Metadata } from "next";

import { GradientDemo } from "./demo";

export const metadata: Metadata = { title: "Gradient demo", robots: { index: false } };

export default function Page() {
  return <GradientDemo />;
}
