import type { Metadata } from "next";

import { AdmitDemo } from "./demo";

export const metadata: Metadata = { title: "Admit demo", robots: { index: false } };

export default function Page() {
  return <AdmitDemo />;
}
