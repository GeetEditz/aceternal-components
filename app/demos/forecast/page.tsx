import type { Metadata } from "next";

import { ForecastDemo } from "./demo";

export const metadata: Metadata = { title: "Forecast demo", robots: { index: false } };

export default function Page() {
  return <ForecastDemo />;
}
