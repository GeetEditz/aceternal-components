import type { Metadata } from "next";

import { TypeTestDemo } from "./demo";

export const metadata: Metadata = { title: "TypeTest demo", robots: { index: false } };

export default function Page() {
  return <TypeTestDemo />;
}
