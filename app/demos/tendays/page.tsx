import type { Metadata } from "next";

import { TenDaysDemo } from "./demo";

export const metadata: Metadata = { title: "TenDays demo", robots: { index: false } };

export default function Page() {
  return <TenDaysDemo />;
}
