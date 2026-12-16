import type { Metadata } from "next";

import { RippleWipeDemo } from "./demo";

export const metadata: Metadata = { title: "Ripple Wipe demo", robots: { index: false } };

export default function Page() {
  return <RippleWipeDemo />;
}
