import type { Metadata } from "next";

import { RideDemo } from "./demo";

export const metadata: Metadata = { title: "Ride demo", robots: { index: false } };

export default function Page() {
  return <RideDemo />;
}
