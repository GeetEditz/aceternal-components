import type { Metadata } from "next";

import { TourDemo } from "./demo";

export const metadata: Metadata = { title: "Tour demo", robots: { index: false } };

export default function Page() {
  return <TourDemo />;
}
