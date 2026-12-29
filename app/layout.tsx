import type { Metadata, Viewport } from "next";

import { Visits } from "@/components/visits";
import { SITE } from "@/lib/catalog";

import { mono, sans } from "./fonts";

import "./globals.css";

const description =
  "Open-source React components with motion, installable with one shadcn command. Free under the MIT licence. From the makers of Aceternal.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Aceternal Components", template: "%s · Aceternal Components" },
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Aceternal Components", description, url: SITE, siteName: "Aceternal Components", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        {children}
        <Visits />
      </body>
    </html>
  );
}
