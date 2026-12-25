import type { Metadata } from "next";

import { DeparturesDemo } from "./demo";

export const metadata: Metadata = { title: "Departures demo", robots: { index: false } };

export default function Page() {
  return <DeparturesDemo />;
}
