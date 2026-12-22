import type { Metadata } from "next";

import { StairsDemo } from "./demo";

export const metadata: Metadata = { title: "Stairs demo", robots: { index: false } };

export default function Page() {
  return <StairsDemo />;
}
