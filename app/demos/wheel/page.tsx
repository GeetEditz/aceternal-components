import type { Metadata } from "next";

import { WheelDemo } from "./demo";

export const metadata: Metadata = { title: "Wheel demo", robots: { index: false } };

export default function Page() {
  return <WheelDemo />;
}
