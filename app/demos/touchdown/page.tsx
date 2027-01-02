import type { Metadata } from "next";

import { TouchdownDemo } from "./demo";

export const metadata: Metadata = { title: "Touchdown demo", robots: { index: false } };

export default function Page() {
  return <TouchdownDemo />;
}
