"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, RotateCcw, SearchX } from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { ProductCard } from "@/components/shared/ProductCard";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState } from "@/components/shared/States";
import { Reveal } from "@/components/shared/Reveal";
import { useCategories, useProductList } from "@/lib/queries";
import { cn } from "@/lib/utils";

const FILE_TYPES = ["ZIP", "PDF", "FIG", "PSD", "PNG", "SVG", "PPTX", "DOCX", "OTF", "TXT", "JSON", "JS"];
const SORTS = [
  { value: "", label: "Recently Added" },
  { value: "recent", label: "Recently Added" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Best Selling" },
  { value: "rating", label: "Top Rated" },
];
const RATINGS = [4, 3, 2];

function ExploreView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const get = (key: string) => params.get(key) ?? "";
  const query = {
    q: get("q"),
    category: get("category"),
    minPrice: get("minPrice"),
    maxPrice: get("maxPrice"),
    minRating: get("minRating"),
    fileType: get("fileType"),
    sort: get("sort"),
    page: get("page") || "1",
  };

  const { data, isLoading, isError, error } = useProductList({
    q: query.q || undefined,
    category: query.category || undefined,
    minPrice: query.minPrice || undefined,
    maxPrice: query.maxPrice || undefined,
    minRating: query.minRating || undefined,
    fileType: query.fileType || undefined,
    sort: query.sort || undefined,
    page: query.page,
    limit: 12,
  });

  const { data: catData } = useCategories();
  const categories = catData?.categories ?? [];

  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all") next.delete(key);
      else next.set(key, value);
    });
    if (!("page" in patch)) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const reset = () => router.replace(pathname, { scroll: false });

  const activeFilterCount = useMemo(
    () =>
      ["category", "minPrice", "maxPrice", "minRating", "fileType", "sort", "q"].filter((k) => get(k)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [params]
  );

  const products = data?.products ?? [];
  const pagination = data?.pagination;

  return (
    <div className="container-x py-10 md:py-14">
      {/* header */}
      <Reveal className="relative overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-surface via-surface to-iris/10 p-6 shadow-card sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-iris/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-volt/10 blur-3xl" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <span className="eyebrow">A better kind of browsing</span>
            <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.3rem)] font-bold leading-[1.02] tracking-[-0.045em] text-ink">
              {query.q ? (
                <>
                  Found for <span className="text-grad">“{query.q}”</span>
                </>
              ) : (
                <>
                  Find your next <span className="text-grad">creative edge.</span>
                </>
              )}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              {isLoading
                ? "Searching the creator collection…"
                : `${pagination?.total ?? 0} considered product${pagination?.total === 1 ? "" : "s"} in the collection`}
              {pagination && pagination.totalPages > 1 && ` · page ${pagination.page} of ${pagination.totalPages}`}
            </p>
          </div>
          <div className="w-full max-w-xl lg:max-w-[460px]">
            <Suspense fallback={<div className="h-[52px] rounded-xl border border-line bg-surface/60" />}>
              <SearchBar initial={query.q} size="md" />
            </Suspense>
          </div>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-[264px_1fr]">
        {/* filters */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <details className="group rounded-2xl border border-line bg-surface p-4 lg:open:contents">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink lg:pointer-events-none">
              <span className="flex items-center gap-2">
                <SlidersHorizontal size={15} className="text-volt" /> Filters
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-volt px-1.5 py-0.5 text-[10px] font-bold text-obsidian">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <span className="text-xs text-mute lg:hidden">{activeFilterCount ? "open" : "tap to open"}</span>
            </summary>

            <div className="mt-4 space-y-5 lg:mt-0 lg:block">
              {/* category */}
              <fieldset>
                <legend className="label-dark mb-2">Category</legend>
                <div className="space-y-1.5">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-mute hover:text-ink">
                    <input
                      type="radio"
                      name="category"
                      className="radio radio-xs radio-success"
                      checked={!query.category}
                      onChange={() => update({ category: undefined })}
                    />
                    All categories
                  </label>
                  {categories.map((cat) => (
                    <label key={cat._id} className="flex cursor-pointer items-center gap-2 text-sm text-mute hover:text-ink">
                      <input
                        type="radio"
                        name="category"
                        className="radio radio-xs radio-success"
                        checked={query.category === cat.slug}
                        onChange={() => update({ category: cat.slug })}
                      />
                      <span className="flex-1 truncate">{cat.name}</span>
                      <span className="text-[11px] text-faint">{cat.productCount ?? 0}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* price */}
              <fieldset>
                <legend className="label-dark mb-2">Price range (USD)</legend>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Min"
                    value={query.minPrice}
                    onChange={(e) => update({ minPrice: e.target.value })}
                    className="input-dark h-9 w-full px-3 text-sm"
                    aria-label="Minimum price"
                  />
                  <span className="text-faint">–</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="Max"
                    value={query.maxPrice}
                    onChange={(e) => update({ maxPrice: e.target.value })}
                    className="input-dark h-9 w-full px-3 text-sm"
                    aria-label="Maximum price"
                  />
                </div>
              </fieldset>

              {/* rating */}
              <fieldset>
                <legend className="label-dark mb-2">Minimum rating</legend>
                <div className="flex flex-wrap gap-1.5">
                  {RATINGS.map((rating) => (
                    <button
                      key={rating}
                      onClick={() => update({ minRating: query.minRating === String(rating) ? undefined : String(rating) })}
                      className={cn(
                        "btn btn-xs rounded-lg border px-2.5 text-xs",
                        query.minRating === String(rating) ? "btn-volt" : "btn-outline-dark"
                      )}
                    >
                      {rating}★ & up
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* file type */}
              <fieldset>
                <legend className="label-dark mb-2">File type</legend>
                <div className="flex flex-wrap gap-1.5">
                  {FILE_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => update({ fileType: query.fileType === type ? undefined : type })}
                      className={cn(
                        "btn btn-xs rounded-lg px-2 text-[11px] font-semibold",
                        query.fileType === type ? "btn-volt" : "btn-outline-dark"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </fieldset>

              <button onClick={reset} className="btn btn-outline-dark btn-sm w-full gap-1.5">
                <RotateCcw size={13} /> Clear all filters
              </button>
            </div>
          </details>
        </aside>

        {/* results */}
        <div>
          {/* sort bar */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.14em] text-faint">
              {isLoading ? "Loading…" : `${products.length} shown`}
            </p>
            <label className="flex items-center gap-2 text-sm text-mute">
              Sort by
              <select
                value={query.sort}
                onChange={(e) => update({ sort: e.target.value })}
                className="input-dark h-9 px-3 text-sm"
                aria-label="Sort products"
              >
                {SORTS.filter((s, i, arr) => arr.findIndex((x) => x.label === s.label) === i).map((sort) => (
                  <option key={sort.label} value={sort.value}>
                    {sort.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card-flat overflow-hidden">
                  <div className="skeleton aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-3 p-4">
                    <div className="skeleton h-3 w-20" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-4 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <EmptyState
              title="Something went wrong"
              description={(error as Error)?.message ?? "The catalogue could not be loaded. Please retry."}
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<SearchX size={22} />}
              title="No products match those filters"
              description="Try removing a filter, widening the price range or searching with different keywords."
              action={{ href: "/explore", label: "Reset search" }}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product, i) => (
                <Reveal key={product._id} delay={Math.min(i * 0.04, 0.2)}>
                  <ProductCard product={product} className="h-full" />
                </Reveal>
              ))}
            </div>
          )}

          {pagination && (
            <Pagination page={pagination.page} totalPages={pagination.totalPages} basePath="/explore" query={query} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-20">
          <div className="skeleton h-10 w-64" />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton aspect-[4/3] rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <ExploreView />
    </Suspense>
  );
}
