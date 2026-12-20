"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, formatMoney, initials, mediaUrlSafe } from "@/lib/utils";

/** Compact product card used by the storefront's Featured Products row. */
export function MarketProductCard({ product }: { product: Product }) {
  const [saved, setSaved] = useState(false);
  const percent = discountPercent(product);
  const creator = product.sellerName ?? "PixelMart creator";

  return (
    <article className="market-card group relative flex h-full flex-col overflow-hidden">
      <Link href={`/products/${product._id}`} className="relative block overflow-hidden bg-surface-2" aria-label={`View ${product.name}`}>
        <div className="aspect-[4/3] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mediaUrlSafe(product.thumbnail)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      </Link>

      <button
        type="button"
        onClick={() => setSaved((value) => !value)}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        aria-pressed={saved}
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-black/5 bg-white/90 text-mute shadow-sm backdrop-blur transition-colors hover:text-rose-500"
      >
        <Heart size={15} className={saved ? "fill-rose-500 text-rose-500" : ""} />
      </button>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-faint">{product.categoryName}</p>
        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-2 min-h-[2.4rem] font-display text-[13.5px] font-semibold leading-snug text-ink transition-colors group-hover:text-volt"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-[15px] font-bold text-ink">
            {formatMoney(product.discountPrice ?? product.price)}
          </span>
          {percent > 0 && (
            <span className="text-[11px] text-faint line-through">{formatMoney(product.price)}</span>
          )}
        </div>

        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-mute">
          <Star size={12} className="fill-warning text-warning" />
          <span className="font-semibold text-ink">{(product.ratingAvg ?? 0).toFixed(1)}</span>
          <span className="text-faint">({product.ratingCount ?? 0})</span>
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[9px] font-bold text-volt">
            {initials(creator)}
          </span>
          <span className="truncate text-[11px] text-mute">{creator}</span>
        </div>
      </div>
    </article>
  );
}

/** Small horizontal card used by the Trending Products strip. */
export function TrendingCard({ product, index }: { product: Product; index: number }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="market-card group flex items-center gap-2.5 rounded-full p-2 pr-3"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-violet-100 font-display text-sm font-bold text-volt">
        {product.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrlSafe(product.thumbnail)} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          index + 1
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="rounded-full bg-volt/12 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-volt">
            Popular
          </span>
          <span className="text-[9px] text-faint">#{index + 1}</span>
        </span>
        <span className="mt-1 block truncate text-[11.5px] font-semibold text-ink group-hover:text-volt">
          {product.name}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-mute">
          <span className="font-bold text-ink">{formatMoney(product.discountPrice ?? product.price)}</span>
          <span className="flex items-center gap-0.5">
            <Star size={9} className="fill-warning text-warning" />
            {(product.ratingAvg ?? 0).toFixed(1)}
          </span>
        </span>
      </span>
    </Link>
  );
}
