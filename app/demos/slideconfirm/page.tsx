import type { Metadata } from "next";

import { SlideConfirmDemo } from "./demo";

export const metadata: Metadata = { title: "SlideConfirm demo", robots: { index: false } };

export default function Page() {
  return <SlideConfirmDemo />;
}
