import type { Metadata } from "next";

import { TrivisionDemo } from "./demo";

export const metadata: Metadata = { title: "Trivision demo", robots: { index: false } };

export default function Page() {
  return <TrivisionDemo />;
}
