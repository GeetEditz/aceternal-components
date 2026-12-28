import type { Metadata } from "next";

import { BedtimeDemo } from "./demo";

export const metadata: Metadata = { title: "Bedtime demo", robots: { index: false } };

export default function Page() {
  return <BedtimeDemo />;
}
