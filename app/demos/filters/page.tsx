import type { Metadata } from "next";

import { FiltersDemo } from "./demo";

export const metadata: Metadata = { title: "Filters demo", robots: { index: false } };

export default function Page() {
  return <FiltersDemo />;
}
