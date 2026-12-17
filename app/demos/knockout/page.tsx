import type { Metadata } from "next";

import { KnockoutDemo } from "./demo";

export const metadata: Metadata = { title: "Knockout demo", robots: { index: false } };

export default function Page() {
  return <KnockoutDemo />;
}
