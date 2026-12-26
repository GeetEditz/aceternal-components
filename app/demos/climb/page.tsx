import type { Metadata } from "next";

import { ClimbDemo } from "./demo";

export const metadata: Metadata = { title: "Climb demo", robots: { index: false } };

export default function Page() {
  return <ClimbDemo />;
}
