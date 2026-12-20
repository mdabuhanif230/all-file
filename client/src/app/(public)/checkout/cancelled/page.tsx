"use client";

import Link from "next/link";
import { CircleSlash, ArrowRight, ShoppingCart } from "lucide-react";

export default function CheckoutCancelledPage() {
  return (
    <div className="container-x max-w-xl py-16 md:py-24">
      <div className="card-flat px-7 py-10 text-center md:px-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-warning/12">
          <CircleSlash size={34} className="text-warning" />
        </span>
        <h1 className="mt-5 font-display text-[clamp(1.7rem,4vw,2.4rem)] font-bold text-ink">
          Checkout cancelled
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mute">
          No payment was made and nothing was charged. Your cart is still waiting for you whenever
          you&apos;re ready.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/checkout" className="btn btn-volt btn-md gap-2 px-6">
            <ShoppingCart size={16} /> Back to cart
          </Link>
          <Link href="/explore" className="btn btn-outline-dark btn-md gap-2 px-6">
            Continue shopping <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
