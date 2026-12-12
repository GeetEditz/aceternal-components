import type { Metadata } from "next";

import { RewriteDemo } from "./demo";

export const metadata: Metadata = { title: "Rewrite demo", robots: { index: false } };

export default function Page() {
  return <RewriteDemo />;
}
