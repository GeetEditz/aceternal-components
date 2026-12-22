import type { Metadata } from "next";

import { TideDemo } from "./demo";

export const metadata: Metadata = { title: "Tide demo", robots: { index: false } };

export default function Page() {
  return <TideDemo />;
}
