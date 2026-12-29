import type { Metadata } from "next";

import { SwellDemo } from "./demo";

export const metadata: Metadata = { title: "Swell demo", robots: { index: false } };

export default function Page() {
  return <SwellDemo />;
}
