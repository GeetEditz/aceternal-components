import type { Metadata } from "next";

import { VellumDemo } from "./demo";

export const metadata: Metadata = { title: "Vellum demo", robots: { index: false } };

export default function Page() {
  return <VellumDemo />;
}
