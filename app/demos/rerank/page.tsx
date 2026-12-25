import type { Metadata } from "next";

import { RerankDemo } from "./demo";

export const metadata: Metadata = { title: "Rerank demo", robots: { index: false } };

export default function Page() {
  return <RerankDemo />;
}
