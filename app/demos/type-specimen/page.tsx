import type { Metadata } from "next";

import { TypeSpecimenDemo } from "./demo";

export const metadata: Metadata = { title: "Type Specimen demo", robots: { index: false } };

export default function Page() {
  return <TypeSpecimenDemo />;
}
