import type { Metadata } from "next";

import { ColorwayDemo } from "./demo";

export const metadata: Metadata = { title: "Colorway demo", robots: { index: false } };

export default function Page() {
  return <ColorwayDemo />;
}
