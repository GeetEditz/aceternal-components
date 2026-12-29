"use client";

import { createContext, useContext, type CSSProperties, type ReactNode } from "react";

/** Set when a demo runs inside a tile of the home page instead of on a page of its own. */
export const DemoTile = createContext<{ variant?: string; pad?: string } | null>(null);

/** The outermost box of a demo: a whole page, or as large as the tile it is in. */
export function DemoMain({ style, children }: { style: CSSProperties; children: ReactNode }) {
  const tile = useContext(DemoTile);
  if (tile) return <div style={{ ...style, minHeight: "100%", boxSizing: "border-box", padding: tile.pad ?? "22px 20px" }}>{children}</div>;
  return <main style={style}>{children}</main>;
}
