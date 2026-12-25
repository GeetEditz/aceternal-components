import type { Metadata } from "next";

import { TokenNetDemo } from "./demo";

export const metadata: Metadata = { title: "TokenNet demo", robots: { index: false } };

export default function Page() {
  return <TokenNetDemo />;
}
