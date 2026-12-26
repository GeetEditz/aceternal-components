import type { Metadata } from "next";

import { TabGridDemo } from "./demo";

export const metadata: Metadata = { title: "TabGrid demo", robots: { index: false } };

export default function Page() {
  return <TabGridDemo />;
}
