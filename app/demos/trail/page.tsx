import type { Metadata } from "next";

import { TrailDemo } from "./demo";

export const metadata: Metadata = { title: "Trail demo", robots: { index: false } };

export default function Page() {
  return <TrailDemo />;
}
