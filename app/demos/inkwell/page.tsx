import type { Metadata } from "next";

import { InkwellDemo } from "./demo";

export const metadata: Metadata = { title: "Inkwell demo", robots: { index: false } };

export default function Page() {
  return <InkwellDemo />;
}
