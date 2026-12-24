import type { Metadata } from "next";

import { PasswordDemo } from "./demo";

export const metadata: Metadata = { title: "Password demo", robots: { index: false } };

export default function Page() {
  return <PasswordDemo />;
}
