"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pagination — works with the backend page/limit metadata (Challenge 2). */
export function Pagination({
  page,
  totalPages,
  basePath,
  query,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const params = new URLSearchParams();
    Object.entries(query ?? {}).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set("page", String(p));
    return `${basePath}?${params.toString()}`;
  };

  const pages = Array.from(new Set([1, totalPages, page - 1, page, page + 1]))
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const items = pages.reduce<Array<{ p: number; gap: boolean }>>((acc, p) => {
    const prev = acc[acc.length - 1]?.p ?? 0;
    acc.push({ p, gap: p - prev > 1 });
    return acc;
  }, []);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Link
        href={href(Math.max(1, page - 1))}
        className={cn("btn btn-outline-dark btn-sm btn-circle", page === 1 && "pointer-events-none opacity-40")}
        aria-label="Previous page"
      >
        <ChevronLeft size={15} />
      </Link>

      {items.map(({ p, gap }) => (
        <span key={p} className="flex items-center gap-1.5">
          {gap && <span className="px-1 text-faint">…</span>}
          <Link
            href={href(p)}
            className={cn(
              "btn btn-sm min-w-9 rounded-lg px-3 text-sm",
              p === page ? "btn-volt" : "btn-outline-dark"
            )}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </Link>
        </span>
      ))}

      <Link
        href={href(Math.min(totalPages, page + 1))}
        className={cn(
          "btn btn-outline-dark btn-sm btn-circle",
          page === totalPages && "pointer-events-none opacity-40"
        )}
        aria-label="Next page"
      >
        <ChevronRight size={15} />
      </Link>
    </nav>
  );
}
