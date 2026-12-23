import type { Metadata } from "next";

import { BentoDemo } from "./demo";

export const metadata: Metadata = { title: "Bento demo", robots: { index: false } };

export default function Page() {
  return <BentoDemo />;
}
