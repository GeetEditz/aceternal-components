import type { Metadata } from "next";

import { PasscodeDemo } from "./demo";

export const metadata: Metadata = { title: "Passcode demo", robots: { index: false } };

export default function Page() {
  return <PasscodeDemo />;
}
