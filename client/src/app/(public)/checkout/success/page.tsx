"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Download, Loader2, ArrowRight, Receipt } from "lucide-react";
import { api, downloadFile } from "@/lib/api";
import { useCart } from "@/store/cart";
import { toast } from "@/lib/toast";
import { formatDate, formatMoney, mediaUrlSafe } from "@/lib/utils";
import type { Order } from "@/lib/types";

/**
 * Payment success page.
 * Calls GET /api/orders/:id/verify so the DB syncs with Stripe even if the
 * webhook hasn't fired yet — the order only shows paid after real verification.
 */
function SuccessView() {
  const params = useSearchParams();
  const orderId = params.get("order") ?? "";
  const clearCart = useCart((s) => s.clear);

  const [order, setOrder] = useState<Order | null>(null);
  const [verified, setVerified] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!orderId) {
        setError("Missing order reference.");
        return;
      }
      try {
        const res = await api.get<{ order: Order; verified: boolean }>(`/orders/${orderId}/verify`);
        if (!alive) return;
        setOrder(res.order);
        setVerified(res.verified);
        if (res.verified) clearCart();
        if (!res.verified && attempt < 3) {
          setTimeout(() => setAttempt((a) => a + 1), 2200);
        }
      } catch (err) {
        if (alive) setError((err as Error).message);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, attempt]);

  if (error) {
    return (
      <div className="container-x py-20">
        <div className="card-flat mx-auto max-w-lg px-8 py-12 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-danger/40 bg-danger/10 text-danger">
            <Receipt size={26} />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-ink">Order not found</h1>
          <p className="mt-2 text-sm text-mute">{error}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/dashboard/buyer/purchases" className="btn btn-outline-dark btn-sm">
              My purchases
            </Link>
            <Link href="/explore" className="btn btn-volt btn-sm">
              Back to Explore
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!order || !verified) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <Loader2 size={34} className="animate-spin text-volt" />
        <h1 className="font-display text-xl font-bold text-ink">
          {order ? "Confirming your payment…" : "Looking up your order…"}
        </h1>
        <p className="max-w-sm text-sm text-mute">
          We&apos;re syncing with Stripe — this usually takes a couple of seconds.
          {attempt > 0 && ` (attempt ${attempt + 1})`}
        </p>
        {attempt >= 3 && order && (
          <Link href={`/dashboard/buyer/purchases`} className="btn btn-outline-dark btn-sm mt-2">
            Check my purchases instead
          </Link>
        )}
      </div>
    );
  }

  const download = async (itemId: string, title: string) => {
    setDownloading(itemId);
    try {
      const name = await downloadFile(`/orders/${order._id}/download/${itemId}`, `${title}.zip`);
      toast.success("Download started", name);
    } catch (err) {
      toast.error("Download failed", (err as Error).message);
    } finally {
      setDownloading("");
    }
  };

  return (
    <div className="container-x max-w-3xl py-12 md:py-16">
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-volt/15">
          <CheckCircle2 size={34} className="text-volt" />
        </span>
        <h1 className="mt-5 font-display text-[clamp(1.8rem,4vw,2.6rem)] font-bold text-ink">
          Payment confirmed 🎉
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-mute">
          Order <span className="font-semibold text-ink">{order.orderNumber}</span> is paid — your
          files are unlocked and ready below. A receipt is in your purchase history.
        </p>
      </div>

      {/* order card */}
      <div className="card-flat mt-8 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2/60 px-6 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-faint">Order number</p>
            <p className="font-display text-lg font-bold text-ink">{order.orderNumber}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-[0.14em] text-faint">Paid</p>
            <p className="font-display text-lg font-bold text-volt">{formatMoney(order.total)}</p>
          </div>
          <span className="rounded-lg bg-success/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-success">
            {order.status}
          </span>
        </div>

        <ul className="divide-y divide-line">
          {order.items.map((item) => (
            <li key={item._id} className="flex flex-wrap items-center gap-4 px-6 py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrlSafe(item.thumbnail)}
                alt={item.title}
                className="h-14 w-16 shrink-0 rounded-lg border border-line object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 font-display text-sm font-semibold text-ink">{item.title}</p>
                <p className="mt-0.5 text-xs text-mute">
                  {formatMoney(item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price)} × {item.quantity}
                </p>
              </div>
              <button
                onClick={() => download(item._id, item.title)}
                disabled={downloading === item._id}
                className="btn btn-volt btn-sm gap-1.5"
              >
                {downloading === item._id ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <Download size={14} />
                )}
                {downloading === item._id ? "Preparing…" : "Download"}
              </button>
            </li>
          ))}
        </ul>

        <div className="border-t border-line px-6 py-4 text-xs text-faint">
          {formatDate(order.createdAt)} · {order.payment.cardBrand && `${order.payment.cardBrand} ···· ${order.payment.last4}`}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/buyer/purchases" className="btn btn-volt btn-md gap-2 px-6">
          Go to my purchases <ArrowRight size={16} />
        </Link>
        <Link href="/explore" className="btn btn-outline-dark btn-md px-6">
          Keep browsing
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-volt" />
        </div>
      }
    >
      <SuccessView />
    </Suspense>
  );
}
