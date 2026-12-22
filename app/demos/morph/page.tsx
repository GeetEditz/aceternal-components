import type { Metadata } from "next";

import { MorphDemo } from "./demo";

export const metadata: Metadata = { title: "Morph demo", robots: { index: false } };

export default function Page() {
  return <MorphDemo />;
}
