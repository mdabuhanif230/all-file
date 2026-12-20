"use client";

import { useEffect, useState } from "react";

/**
 * Today's date, rendered after mount so `new Date()` never leaks into the
 * prerender pass (Next 16 blocks unstable date values in client components).
 */
export function DashboardDate({ prefix = "" }: { prefix?: string }) {
  const [label, setLabel] = useState("");
  // Date must be resolved in the browser — a literal new Date() breaks prerendering.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabel(
      new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
    );
  }, []);
  if (!label) return <span className="inline-block h-4 w-36 rounded bg-white/[0.04]" aria-hidden />;
  return <span>{prefix}{label}</span>;
}
