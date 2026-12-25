import type { Metadata } from "next";

import { InsertDemo } from "./demo";

export const metadata: Metadata = { title: "Insert demo", robots: { index: false } };

export default function Page() {
  return <InsertDemo />;
}
