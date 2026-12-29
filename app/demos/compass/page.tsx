import type { Metadata } from "next";

import { CompassDemo } from "./demo";

export const metadata: Metadata = { title: "Compass demo", robots: { index: false } };

export default function Page() {
  return <CompassDemo />;
}
