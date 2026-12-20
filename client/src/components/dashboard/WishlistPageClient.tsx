"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { DashboardHeading } from "@/components/dashboard/parts";
import { ProductCard } from "@/components/shared/ProductCard";
import { EmptyState, Spinner } from "@/components/shared/States";
import { Reveal } from "@/components/shared/Reveal";
import { useWishlist } from "@/lib/queries";

export default function WishlistPage() {
  const { data, isLoading, isError } = useWishlist();
  const products = data?.products ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="Wishlist"
        title="Saved for later"
        description="Products you starred while browsing — removed items disappear automatically."
      />

      {isLoading ? (
        <Spinner label="Loading wishlist" />
      ) : isError ? (
        <EmptyState title="Couldn't load your wishlist" description="Please retry in a moment." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Heart size={22} />}
          title="Nothing saved yet"
          description="Tap the wishlist button on any product page and it will wait for you here."
          action={{ href: "/explore", label: "Explore products" }}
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

      <div className="mt-8">
        <Link href="/explore" className="btn btn-outline-dark btn-sm">
          ← Keep browsing
        </Link>
      </div>
    </>
  );
}
