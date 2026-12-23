import type { Metadata } from "next";

import { MenubarDemo } from "./demo";

export const metadata: Metadata = { title: "Menubar demo", robots: { index: false } };

export default function Page() {
  return <MenubarDemo />;
}
