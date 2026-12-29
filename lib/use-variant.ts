"use client";

import { useContext, useEffect, useState } from "react";

import { DemoTile } from "@/lib/demo-tile";

/* Demo pages read ?variant=<id> so each docs example can show its own live version. */
export function useVariant<T extends string>(allowed: readonly T[]): T | null {
  const tile = useContext(DemoTile);
  const [v, setV] = useState<T | null>(null);
  useEffect(() => {
    const q = (tile ? tile.variant ?? null : new URLSearchParams(location.search).get("variant")) as T | null;
    setV(q && allowed.includes(q) ? q : allowed[0]!);
  }, [allowed, tile]);
  return v;
}
