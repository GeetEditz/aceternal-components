import type { Metadata } from "next";

import { TakeoverDemo } from "./demo";

export const metadata: Metadata = { title: "Takeover demo", robots: { index: false } };

export default function Page() {
  return <TakeoverDemo />;
}
