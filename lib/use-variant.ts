"use client";

import { useEffect, useState } from "react";

/* Demo pages read ?variant=<id> so each docs example can show its own live version. */
export function useVariant<T extends string>(allowed: readonly T[]): T | null {
  const [v, setV] = useState<T | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("variant") as T | null;
    setV(q && allowed.includes(q) ? q : allowed[0]!);
  }, [allowed]);
  return v;
}
