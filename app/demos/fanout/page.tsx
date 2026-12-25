import type { Metadata } from "next";

import { FanOutDemo } from "./demo";

export const metadata: Metadata = { title: "FanOut demo", robots: { index: false } };

export default function Page() {
  return <FanOutDemo />;
}
