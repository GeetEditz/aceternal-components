import type { Metadata } from "next";

import { UncoverDemo } from "./demo";

export const metadata: Metadata = { title: "Uncover demo", robots: { index: false } };

export default function Page() {
  return <UncoverDemo />;
}
