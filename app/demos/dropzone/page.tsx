import type { Metadata } from "next";

import { DropzoneDemo } from "./demo";

export const metadata: Metadata = { title: "Dropzone demo", robots: { index: false } };

export default function Page() {
  return <DropzoneDemo />;
}
