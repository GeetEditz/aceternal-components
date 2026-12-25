import type { Metadata } from "next";

import { StoriesDemo } from "./demo";

export const metadata: Metadata = { title: "Stories demo", robots: { index: false } };

export default function Page() {
  return <StoriesDemo />;
}
