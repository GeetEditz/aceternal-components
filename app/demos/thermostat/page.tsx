import type { Metadata } from "next";

import { ThermostatDemo } from "./demo";

export const metadata: Metadata = { title: "Thermostat demo", robots: { index: false } };

export default function Page() {
  return <ThermostatDemo />;
}
