import type { Metadata } from "next";

import { RegisterDemo } from "./demo";

export const metadata: Metadata = { title: "Register demo", robots: { index: false } };

export default function Page() {
  return <RegisterDemo />;
}
