import type { Metadata } from "next";

import { MetroDemo } from "./demo";

export const metadata: Metadata = { title: "Metro demo", robots: { index: false } };

export default function Page() {
  return <MetroDemo />;
}
