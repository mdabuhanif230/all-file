"use client";

import Link from "next/link";
import { ArrowUpRight, Download, Eye } from "lucide-react";
import { motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { Rating } from "./Rating";
import { discountPercent, formatMoney, mediaUrlSafe, cn } from "./productCardUtils";

interface ProductCardProps {
  product: Product;
  href?: string;
  showSales?: boolean;
  className?: string;
}

export function ProductCard({ product, href, showSales = false, className }: ProductCardProps) {
  const percent = discountPercent(product);

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={cn("card-quiet group flex h-full flex-col overflow-hidden rounded-[1.35rem]", className)}
    >
      {/* thumbnail */}
      <Link
        href={href ?? `/products/${product._id}`}
        className="relative block overflow-hidden bg-surface-2"
        aria-label={`View ${product.name}`}
      >
        <div className="aspect-[5/3] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mediaUrlSafe(product.thumbnail)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 opacity-70 transition-opacity group-hover:opacity-90" />
        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/35 bg-black/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md">
          {product.categoryName}
        </span>
        {percent > 0 && (
          <span className="absolute bottom-3.5 left-3.5 rounded-full bg-volt px-2.5 py-1 text-[10px] font-bold text-obsidian shadow-lg">
            −{percent}%
          </span>
        )}
        <span className="absolute right-3.5 top-3.5 rounded-full border border-white/35 bg-black/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
          {product.fileType}
        </span>
        <span className="absolute bottom-3.5 right-3.5 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-slate-950 opacity-0 shadow-xl transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={17} />
        </span>
      </Link>

      {/* body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          {showSales && (
            <span className="flex items-center gap-1.5 rounded-full bg-volt/10 px-2 py-1 text-[10px] font-semibold text-volt">
              <Download size={11} /> {product.totalSales ?? 0}
              <span className="font-medium text-mute">sold</span>
            </span>
          )}
          {!showSales && <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-faint">Creator pick</span>}
          <span className="text-[11px] font-medium text-mute">{product.categoryName}</span>
        </div>

        <Link
          href={href ?? `/products/${product._id}`}
          className="mt-2 line-clamp-2 min-h-[2.9rem] font-display text-[17px] font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-volt"
        >
          {product.name}
        </Link>

        <p className="mt-1 truncate text-xs text-mute">
          by <span className="text-mute/90">{product.sellerName ?? "PixelMart creator"}</span>
        </p>

        <div className="mt-3">
          <Rating value={product.ratingAvg} count={product.ratingCount} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line/80 pt-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-faint">One-time purchase</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                {formatMoney(product.discountPrice ?? product.price)}
              </span>
              {discountPercent(product) > 0 && (
                <span className="text-xs text-faint line-through">{formatMoney(product.price)}</span>
              )}
            </div>
          </div>
          <Link
            href={href ?? `/products/${product._id}`}
            className="btn btn-volt btn-sm btn-circle shrink-0"
            aria-label={`View details for ${product.name}`}
          >
            <Eye size={15} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
