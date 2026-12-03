import type { Metadata } from "next";

import { AuraDemo } from "./demo";

export const metadata: Metadata = { title: "Aura demo", robots: { index: false } };

export default function Page() {
  return <AuraDemo />;
}
