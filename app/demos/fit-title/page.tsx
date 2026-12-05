import type { Metadata } from "next";

import { FitTitleDemo } from "./demo";

export const metadata: Metadata = { title: "Fit Title demo", robots: { index: false } };

export default function Page() {
  return <FitTitleDemo />;
}
