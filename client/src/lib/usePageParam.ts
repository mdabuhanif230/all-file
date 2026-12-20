"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Dashboard lists paginate with the shared <Pagination> component, which renders
 * real <Link>s to `?page=N`. Keeping the page in local state would desync from
 * those links, so the URL is the source of truth: `page` is read from the query
 * string and `setPage` rewrites it (keeping every other filter param intact).
 */
export function usePageParam(): [number, (next: number) => void] {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();

  const parsed = Number(params.get("page") ?? "1");
  const page = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;

  const setPage = useCallback(
    (next: number) => {
      const qs = new URLSearchParams(params.toString());
      if (next <= 1) qs.delete("page");
      else qs.set("page", String(next));
      const query = qs.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  return [page, setPage];
}
