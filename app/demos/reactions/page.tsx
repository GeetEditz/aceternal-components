import type { Metadata } from "next";

import { ReactionsDemo } from "./demo";

export const metadata: Metadata = { title: "Reactions demo", robots: { index: false } };

export default function Page() {
  return <ReactionsDemo />;
}
