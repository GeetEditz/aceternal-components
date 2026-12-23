import type { Metadata } from "next";

import { UndoDemo } from "./demo";

export const metadata: Metadata = { title: "Undo demo", robots: { index: false } };

export default function Page() {
  return <UndoDemo />;
}
