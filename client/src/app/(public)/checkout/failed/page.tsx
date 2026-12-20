"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, RotateCcw, ArrowRight, LifeBuoy } from "lucide-react";

function FailedView() {
  const params = useSearchParams();
  const orderId = params.get("order");
  const reason = params.get("reason");

  return (
    <div className="container-x max-w-xl py-16 md:py-24">
      <div className="card-flat px-7 py-10 text-center md:px-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-danger/12">
          <XCircle size={34} className="text-danger" />
        </span>
        <h1 className="mt-5 font-display text-[clamp(1.7rem,4vw,2.4rem)] font-bold text-ink">
          Payment didn&apos;t go through
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mute">
          {reason ?? "Your card was declined or the payment was interrupted."} No money was taken —
          you can safely retry with the same cart.
        </p>

        {orderId && (
          <p className="mt-4 inline-block rounded-lg border border-line bg-surface-2/60 px-4 py-2 text-xs text-faint">
            Order reference: <span className="font-mono text-mute">{orderId}</span>
          </p>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/checkout" className="btn btn-volt btn-md gap-2 px-6">
            <RotateCcw size={16} /> Try again
          </Link>
          <Link href="/explore" className="btn btn-outline-dark btn-md px-6">
            Keep browsing
          </Link>
        </div>

        <div className="mt-7 rounded-xl border border-line bg-surface-2/50 p-4 text-left">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <LifeBuoy size={15} className="text-volt" /> Repeated failures?
          </p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-mute">
            <li>• In Stripe test mode use card 4242 4242 4242 4242, any future expiry, any CVC.</li>
            <li>• Check the server&apos;s <span className="font-mono">STRIPE_SECRET_KEY</span> is set.</li>
            <li>• Still stuck? <Link href="/contact" className="text-volt underline-offset-2 hover:underline">Contact support</Link> with the reference above.</li>
          </ul>
        </div>

        <Link
          href="/dashboard/buyer/purchases"
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-faint transition-colors hover:text-mute"
        >
          View my orders <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-volt" />
        </div>
      }
    >
      <FailedView />
    </Suspense>
  );
}
