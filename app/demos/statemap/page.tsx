import type { Metadata } from "next";

import { StateMapDemo } from "./demo";

export const metadata: Metadata = { title: "StateMap demo", robots: { index: false } };

export default function Page() {
  return <StateMapDemo />;
}
