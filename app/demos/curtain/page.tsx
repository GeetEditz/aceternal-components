import type { Metadata } from "next";

import { CurtainDemo } from "./demo";

export const metadata: Metadata = { title: "Curtain demo", robots: { index: false } };

export default function Page() {
  return <CurtainDemo />;
}
