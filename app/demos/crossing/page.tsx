import type { Metadata } from "next";

import { CrossingDemo } from "./demo";

export const metadata: Metadata = { title: "Crossing demo", robots: { index: false } };

export default function Page() {
  return <CrossingDemo />;
}
