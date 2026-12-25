import type { Metadata } from "next";

import { CoCursorsDemo } from "./demo";

export const metadata: Metadata = { title: "CoCursors demo", robots: { index: false } };

export default function Page() {
  return <CoCursorsDemo />;
}
