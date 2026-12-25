import type { Metadata } from "next";

import { GuardFunnelDemo } from "./demo";

export const metadata: Metadata = { title: "GuardFunnel demo", robots: { index: false } };

export default function Page() {
  return <GuardFunnelDemo />;
}
