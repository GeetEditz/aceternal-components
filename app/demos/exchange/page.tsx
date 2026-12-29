import type { Metadata } from "next";

import { ExchangeDemo } from "./demo";

export const metadata: Metadata = { title: "Exchange demo", robots: { index: false } };

export default function Page() {
  return <ExchangeDemo />;
}
