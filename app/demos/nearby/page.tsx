import type { Metadata } from "next";

import { NearbyDemo } from "./demo";

export const metadata: Metadata = { title: "Nearby demo", robots: { index: false } };

export default function Page() {
  return <NearbyDemo />;
}
