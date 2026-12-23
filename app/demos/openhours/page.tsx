import type { Metadata } from "next";

import { OpenHoursDemo } from "./demo";

export const metadata: Metadata = { title: "OpenHours demo", robots: { index: false } };

export default function Page() {
  return <OpenHoursDemo />;
}
