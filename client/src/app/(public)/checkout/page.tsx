"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  XCircle,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { RequireAuth } from "@/components/RequireAuth";
import { useCart } from "@/store/cart";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { cn, formatMoney, mediaUrlSafe } from "@/lib/utils";
import type { Order } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Payment step — Stripe PaymentElement (embedded, dark-themed)        */
/* ------------------------------------------------------------------ */

function PaymentForm({
  orderId,
  onFail,
}: {
  orderId: string;
  onFail: (message: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/success?order=${orderId}` },
      redirect: "if_required",
    });

    if (error) {
      onFail(error.message ?? "Payment failed.");
      return;
    }

    if (paymentIntent && paymentIntent.status === "succeeded") {
      router.push(`/checkout/success?order=${orderId}`);
      return;
    }
    if (paymentIntent && (paymentIntent.status === "canceled" || paymentIntent.status === "requires_payment_method")) {
      await api.post(`/orders/${orderId}/fail`).catch(() => undefined);
      onFail("The payment was not completed.");
      return;
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <PaymentElement
        options={{
          layout: "tabs",
          fields: { billingDetails: "never" },
          wallets: { applePay: "never", googlePay: "never" },
        }}
      />

      <button type="submit" disabled={!stripe || busy} className="btn btn-volt btn-md w-full gap-2">
        {busy ? <span className="loading loading-spinner loading-xs" /> : <Lock size={16} />}
        {busy ? "Processing…" : "Pay securely"}
      </button>

      <p className="flex items-center justify-center gap-2 text-center text-[11px] text-faint">
        <ShieldCheck size={13} className="text-volt" />
        Payments processed by Stripe — card details never touch PixelMart servers.
      </p>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Checkout page                                                       */
/* ------------------------------------------------------------------ */

type Step = "review" | "pay";

function CheckoutView() {
  const router = useRouter();
  const { lines, remove, clear, subtotal } = useCart();
  const [step, setStep] = useState<Step>("review");
  const [creating, setCreating] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [orderId, setOrderId] = useState("");
  const [publishableKey, setPublishableKey] = useState("");
  const [stripeError, setStripeError] = useState<string | null>(null);

  // server is the source of truth for final amounts — these are display-only estimates
  const estimatedTotal = subtotal();

  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    [publishableKey]
  );

  const startPayment = async () => {
    if (lines.length === 0) {
      toast.warning("Cart is empty", "Add at least one product before checkout.");
      return;
    }
    setCreating(true);
    setStripeError(null);
    try {
      const res = await api.post<{ order: Order; clientSecret: string; publishableKey: string }>(
        "/orders",
        { items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })) }
      );
      setOrderId(String(res.order._id));
      setPublishableKey(res.publishableKey || process.env.NEXT_PUBLIC_STRIPE_PK || "");

      if (!res.clientSecret) {
        setStripeError(
          "Stripe is not configured on the server yet (STRIPE_SECRET_KEY missing). Your order # " +
            `${res.order.orderNumber} is saved as pending — add the key and retry.`
        );
        return;
      }
      setClientSecret(res.clientSecret);
      setStep("pay");
    } catch (err) {
      toast.error("Could not start checkout", (err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const cancelOrder = async () => {
    if (orderId) await api.post(`/orders/${orderId}/cancel`).catch(() => undefined);
    setStep("review");
    setClientSecret("");
    router.push("/checkout/cancelled");
  };

  const fail = async (message: string) => {
    if (orderId) await api.post(`/orders/${orderId}/fail`).catch(() => undefined);
    toast.error("Payment failed", message);
    router.push(`/checkout/failed?order=${orderId}&reason=${encodeURIComponent(message)}`);
  };

  if (lines.length === 0 && step === "review") {
    return (
      <div className="container-x py-20">
        <div className="card-flat mx-auto max-w-lg px-8 py-14 text-center">
          <ShoppingBag size={36} className="mx-auto text-volt" />
          <h1 className="mt-5 font-display text-2xl font-bold text-ink">Your cart is empty</h1>
          <p className="mt-2 text-sm text-mute">
            Find something worth downloading and it will show up here.
          </p>
          <Link href="/explore" className="btn btn-volt btn-md mt-6 gap-2">
            Explore products <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-10 md:py-14">
      <span className="eyebrow">Checkout</span>
      <div className="mt-3 grid gap-5 xl:grid-cols-[1fr_auto] xl:items-end">
        <div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.7rem)] font-bold tracking-tight text-ink">
            {step === "review" ? "Review your order" : "Complete payment"}
          </h1>
          <p className="mt-2 text-sm text-mute">
            {step === "review"
              ? "Confirm your collection, then continue to secure checkout."
              : "Enter your card details in the secure Stripe form."}
          </p>
        </div>
        <ol className="flex items-center gap-2" aria-label="Checkout progress">
          {["Review", "Payment", "Download"].map((label, index) => {
            const current = step === "review" ? index === 0 : index <= 1;
            return (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border font-display text-xs font-bold",
                    current
                      ? "border-volt bg-volt text-obsidian"
                      : "border-line bg-surface text-faint"
                  )}
                >
                  {index + 1}
                </span>
                <span className={cn("hidden text-xs font-semibold sm:block", current ? "text-ink" : "text-faint")}>
                  {label}
                </span>
                {index < 2 && <span className="h-px w-5 bg-line sm:w-8" />}
              </li>
            );
          })}
        </ol>
        {step === "pay" && (
          <button onClick={cancelOrder} className="btn btn-outline-dark btn-sm gap-1.5 justify-self-end text-danger">
            <XCircle size={14} /> Cancel order
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* items / payment */}
        <div className="space-y-4">
          {step === "review" ? (
            lines.map((line) => (
              <div key={line.productId} className="card-flat flex items-center gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrlSafe(line.thumbnail)}
                  alt={line.title}
                  className="h-16 w-20 shrink-0 rounded-lg border border-line object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${line.productId}`}
                    className="line-clamp-1 font-display text-sm font-semibold text-ink transition-colors hover:text-volt"
                  >
                    {line.title}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-mute">
                    {line.sellerName ? `by ${line.sellerName}` : "PixelMart creator"} · qty {line.quantity}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-bold text-ink">
                    {formatMoney(
                      (line.discountPrice && line.discountPrice > 0 ? line.discountPrice : line.price) *
                        line.quantity
                    )}
                  </p>
                  {line.discountPrice && line.discountPrice > 0 && line.discountPrice < line.price && (
                    <p className="text-[11px] text-faint line-through">{formatMoney(line.price * line.quantity)}</p>
                  )}
                </div>
                <button
                  onClick={() => remove(line.productId)}
                  aria-label={`Remove ${line.title}`}
                  className="btn btn-circle btn-ghost btn-xs text-faint hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          ) : stripeError ? (
            <div className="card-flat border-warning/40 p-6">
              <p className="text-sm leading-relaxed text-warning">{stripeError}</p>
              <div className="mt-4 flex gap-2">
                <Link href="/dashboard/buyer/purchases" className="btn btn-outline-dark btn-sm">
                  View my orders
                </Link>
                <Link href="/explore" className="btn btn-volt btn-sm">
                  Keep shopping
                </Link>
              </div>
            </div>
          ) : clientSecret && stripePromise ? (
            <div className="card-flat p-6">
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: {
                    theme: "night",
                    variables: {
                      colorPrimary: "#cbff3d",
                      colorBackground: "#1a1a22",
                      colorText: "#f4f4f6",
                      colorDanger: "#ff5c7a",
                      borderRadius: "10px",
                      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
                      fontSizeBase: "14px",
                    },
                  },
                }}
              >
                <PaymentForm orderId={orderId} onFail={fail} />
              </Elements>
            </div>
          ) : (
            <div className="card-flat flex flex-col items-center gap-3 p-10 text-center">
              <span className="loading loading-spinner loading-md text-volt" />
              <p className="text-sm text-mute">Preparing secure payment…</p>
            </div>
          )}
        </div>

        {/* summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-flat p-5">
            <h2 className="font-display text-base font-semibold text-ink">Order summary</h2>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-mute">
                <dt>Items ({lines.reduce((n, l) => n + l.quantity, 0)})</dt>
                <dd>{formatMoney(estimatedTotal)}</dd>
              </div>
              <div className="flex justify-between text-mute">
                <dt>Discount</dt>
                <dd className="text-success">applied at order creation</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 font-semibold text-ink">
                <dt>Final amount</dt>
                <dd className="font-display text-lg">{formatMoney(estimatedTotal)}</dd>
              </div>
            </dl>

            {step === "review" ? (
              <button onClick={startPayment} disabled={creating} className="btn btn-volt btn-md mt-5 w-full gap-2">
                {creating ? <span className="loading loading-spinner loading-xs" /> : <CreditCard size={16} />}
                {creating ? "Creating order…" : "Continue to payment"}
              </button>
            ) : (
              <p className="mt-5 flex items-start gap-2 rounded-lg border border-line bg-surface-2/60 p-3 text-[11.5px] leading-relaxed text-mute">
                <Lock size={13} className="mt-0.5 shrink-0 text-volt" />
                Order is locked at the server-side total. A card like 4242 4242 4242 4242 works in
                Stripe test mode.
              </p>
            )}

            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[11.5px] text-faint">
              {[
                "Instant download after payment",
                "Paid orders unlock permanent access",
                "10% platform fee, 90% to the creator",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <ShieldCheck size={12} className="mt-0.5 shrink-0 text-volt" /> {line}
                </li>
              ))}
            </ul>

            {step === "review" && lines.length > 0 && (
              <button
                onClick={() => {
                  clear();
                  toast.info("Cart cleared");
                }}
                className="mt-4 w-full text-center text-xs text-faint underline-offset-2 transition-colors hover:text-danger hover:underline"
              >
                Clear cart
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth role="buyer">
      <CheckoutView />
    </RequireAuth>
  );
}
