import type { Metadata } from "next";

import { SolveDemo } from "./demo";

export const metadata: Metadata = { title: "Solve demo", robots: { index: false } };

export default function Page() {
  return <SolveDemo />;
}
