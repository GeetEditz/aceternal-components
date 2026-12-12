import type { Metadata } from "next";

import { ConcertinaDemo } from "./demo";

export const metadata: Metadata = { title: "Concertina demo", robots: { index: false } };

export default function Page() {
  return <ConcertinaDemo />;
}
