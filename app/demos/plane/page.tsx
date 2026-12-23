import type { Metadata } from "next";

import { PlaneDemo } from "./demo";

export const metadata: Metadata = { title: "Plane demo", robots: { index: false } };

export default function Page() {
  return <PlaneDemo />;
}
