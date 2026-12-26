import type { Metadata } from "next";

import { YearGridDemo } from "./demo";

export const metadata: Metadata = { title: "YearGrid demo", robots: { index: false } };

export default function Page() {
  return <YearGridDemo />;
}
