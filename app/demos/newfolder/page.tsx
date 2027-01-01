import type { Metadata } from "next";

import { NewFolderDemo } from "./demo";

export const metadata: Metadata = { title: "NewFolder demo", robots: { index: false } };

export default function Page() {
  return <NewFolderDemo />;
}
