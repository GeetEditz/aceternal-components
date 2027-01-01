import type { Metadata } from "next";

import { DayKeysDemo } from "./demo";

export const metadata: Metadata = { title: "DayKeys demo", robots: { index: false } };

export default function Page() {
  return <DayKeysDemo />;
}
