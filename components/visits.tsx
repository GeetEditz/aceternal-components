"use client";

import { Analytics } from "@vercel/analytics/next";
import { useEffect, useState } from "react";

/** Counts visits. Only for the page somebody opened: the demos shown inside it are pages too, and would all be counted. */
export function Visits() {
  const [own, setOwn] = useState(false);
  useEffect(() => setOwn(window.self === window.top), []);
  return own ? <Analytics /> : null;
}
