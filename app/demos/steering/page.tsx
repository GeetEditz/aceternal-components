import type { Metadata } from "next";

import { SteeringDemo } from "./demo";

export const metadata: Metadata = { title: "Steering demo", robots: { index: false } };

export default function Page() {
  return <SteeringDemo />;
}
