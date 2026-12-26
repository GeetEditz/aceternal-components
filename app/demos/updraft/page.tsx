import type { Metadata } from "next";

import { UpdraftDemo } from "./demo";

export const metadata: Metadata = { title: "Updraft demo", robots: { index: false } };

export default function Page() {
  return <UpdraftDemo />;
}
