"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

/**
 * Route-level error boundary (spec: error handling page).
 * Catches render/data failures inside the route tree with a recovery path.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[PixelMart route error]", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-danger/40 bg-danger/10 text-danger">
        <AlertTriangle size={26} />
      </span>
      <h1 className="mt-5 font-display text-2xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-mute">
        An unexpected error interrupted this page. Your data is safe — try again, or head back to
        the marketplace.
      </p>
      {error?.digest && <p className="mt-2 text-[11px] text-faint">Ref: {error.digest}</p>}

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="btn btn-volt btn-md gap-2 px-6">
          <RotateCcw size={16} /> Try again
        </button>
        <Link href="/" className="btn btn-outline-dark btn-md gap-2 px-6">
          <Home size={16} /> Back home
        </Link>
      </div>
    </div>
  );
}
