import type { Metadata } from "next";

import { EaseCurveDemo } from "./demo";

export const metadata: Metadata = { title: "EaseCurve demo", robots: { index: false } };

export default function Page() {
  return <EaseCurveDemo />;
}
