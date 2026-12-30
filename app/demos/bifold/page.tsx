import type { Metadata } from "next";

import { BifoldDemo } from "./demo";

export const metadata: Metadata = { title: "Bifold demo", robots: { index: false } };

export default function Page() {
  return <BifoldDemo />;
}
