import type { Metadata } from "next";

import { FanDemo } from "./demo";

export const metadata: Metadata = { title: "Fan demo", robots: { index: false } };

export default function Page() {
  return <FanDemo />;
}
