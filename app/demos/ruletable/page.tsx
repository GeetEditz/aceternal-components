import type { Metadata } from "next";

import { RuleTableDemo } from "./demo";

export const metadata: Metadata = { title: "RuleTable demo", robots: { index: false } };

export default function Page() {
  return <RuleTableDemo />;
}
