import type { Metadata } from "next";

import { SleeveDemo } from "./demo";

export const metadata: Metadata = { title: "Sleeve demo", robots: { index: false } };

export default function Page() {
  return <SleeveDemo />;
}
