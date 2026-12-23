import type { Metadata } from "next";

import { SeatsDemo } from "./demo";

export const metadata: Metadata = { title: "Seats demo", robots: { index: false } };

export default function Page() {
  return <SeatsDemo />;
}
