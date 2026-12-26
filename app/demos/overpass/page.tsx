import type { Metadata } from "next";

import { OverpassDemo } from "./demo";

export const metadata: Metadata = { title: "Overpass demo", robots: { index: false } };

export default function Page() {
  return <OverpassDemo />;
}
