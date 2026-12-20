"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Download,
  MessageSquareText,
  Package,
  Pencil,
  ShoppingBag,
  Star,
  Wallet,
} from "lucide-react";
import { DashboardHeading, Panel, StatCard, StatusPill, TableWrap } from "@/components/dashboard/parts";
import { EmptyState, Spinner } from "@/components/shared/States";
import { Rating } from "@/components/shared/Rating";
import { Pagination } from "@/components/shared/Pagination";
import { Reveal } from "@/components/shared/Reveal";
import { useBuyerStats, useMyOrders, useMyReviews } from "@/lib/queries";
import { api, downloadFile } from "@/lib/api";
import { toast } from "@/lib/toast";
import { usePageParam } from "@/lib/usePageParam";
import { formatDate, formatMoney, mediaUrlSafe } from "@/lib/utils";
import { DashboardDate } from "@/components/dashboard/dateStamp";

/* ============================== overview ============================== */

export function BuyerOverview() {
  const { data, isLoading } = useBuyerStats();
  const { data: ordersData } = useMyOrders({ page: 1 });
  const stats = data?.stats;
  const recent = data?.recentPurchases ?? [];

  if (isLoading) return <Spinner label="Loading your dashboard" />;

  return (
    <>
      <DashboardHeading
        eyebrow="Buyer dashboard"
        title="Welcome back to your hub"
        description="Track purchases, re-download your files and manage reviews — everything you own in one place."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Purchases" value={stats?.totalPurchases ?? 0} icon={<ShoppingBag size={19} />} hint="Paid orders" />
        <StatCard label="Total spent" value={formatMoney(stats?.totalSpent ?? 0)} icon={<Wallet size={19} />} accent="iris" hint="Across all orders" />
        <StatCard label="Downloadable" value={stats?.downloadableProducts ?? 0} icon={<Download size={19} />} accent="success" hint="Files you can grab" />
        <StatCard label="Reviews written" value={stats?.totalReviews ?? 0} icon={<Star size={19} />} accent="warning" hint="Verified purchases" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Recent purchases" subtitle="Your latest orders and their status">
          {recent.length === 0 ? (
            <EmptyState
              title="No purchases yet"
              description="Everything you buy will show up here with instant download access."
              action={{ href: "/explore", label: "Find your first product" }}
            />
          ) : (
            <TableWrap>
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((order) => (
                  <tr key={order._id} className="border-t border-line">
                    <td className="py-3 font-mono text-xs text-mute">{order.orderNumber}</td>
                    <td className="py-3 text-sm text-ink">{order.items.length}</td>
                    <td className="py-3 text-sm font-semibold text-ink">{formatMoney(order.total)}</td>
                    <td className="py-3"><StatusPill status={order.status} /></td>
                    <td className="py-3 text-xs text-faint">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
          <div className="mt-4 flex justify-end">
            <Link href="/dashboard/buyer/purchases" className="btn btn-outline-dark btn-xs">
              View all purchases →
            </Link>
          </div>
        </Panel>

        <Panel title="Quick actions" subtitle="Jump straight into a task" delay={0.06}>
          <div className="space-y-2.5">
            {[
              { href: "/explore", label: "Browse marketplace", icon: <Package size={15} /> },
              { href: "/dashboard/buyer/wishlist", label: "Open wishlist", icon: <Star size={15} /> },
              { href: "/dashboard/buyer/reviews", label: "Manage reviews", icon: <MessageSquareText size={15} /> },
              { href: "/become-seller", label: "Apply to sell", icon: <Pencil size={15} /> },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/50 px-4 py-3 text-sm text-mute transition-colors hover:border-volt/40 hover:text-volt"
              >
                <span className="text-volt">{action.icon}</span>
                {action.label}
                <span className="ml-auto text-xs">→</span>
              </Link>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-line bg-surface-2/50 p-4">
            <p className="text-xs leading-relaxed text-mute">
              <DashboardDate /> — your order history and downloads stay available forever.
            </p>
          </div>
        </Panel>
      </div>

      {ordersData?.pagination && ordersData.pagination.total > 0 && (
        <div className="mt-6">
          <Panel title="Order history" subtitle={`${ordersData.pagination.total} orders on record`}>
            <TableWrap>
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                  <th className="pb-3">Order #</th>
                  <th className="pb-3">Products</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {ordersData.orders.map((order) => (
                  <tr key={order._id} className="border-t border-line">
                    <td className="py-3 font-mono text-xs text-mute">{order.orderNumber}</td>
                    <td className="max-w-[240px] truncate py-3 text-sm text-ink">
                      {order.items.map((i) => i.title).join(", ")}
                    </td>
                    <td className="py-3 text-sm font-semibold text-ink">{formatMoney(order.total)}</td>
                    <td className="py-3"><StatusPill status={order.payment.status} /></td>
                    <td className="py-3 text-xs text-faint">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Panel>
        </div>
      )}
    </>
  );
}

/* ============================== purchases ============================= */

export function BuyerPurchases() {
  const [page, setPage] = usePageParam();
  const [status, setStatus] = useState("all");
  const { data, isLoading } = useMyOrders({ page, status: status === "all" ? undefined : status });
  const [downloading, setDownloading] = useState("");

  const download = async (orderId: string, itemId: string, title: string) => {
    setDownloading(itemId);
    try {
      const name = await downloadFile(`/orders/${orderId}/download/${itemId}`, `${title}.zip`);
      toast.success("Download started", name);
    } catch (err) {
      toast.error("Download failed", (err as Error).message);
    } finally {
      setDownloading("");
    }
  };

  const orders = data?.orders ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="My purchases"
        title="Orders & downloads"
        description="Every paid order, with permanent access to its files."
        action={
          <label className="flex items-center gap-2 text-sm text-mute">
            Status
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-dark h-9 px-3 text-sm">
              {["all", "paid", "pending", "failed", "cancelled"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        }
      />

      {isLoading ? (
        <Spinner label="Loading purchases" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders here"
          description={status === "all" ? "Your purchases will appear here after checkout." : `No ${status} orders found.`}
          action={{ href: "/explore", label: "Browse products" }}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => (
            <Reveal key={order._id} delay={Math.min(i * 0.04, 0.2)}>
              <div className="card-flat overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2/50 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-faint">Order</p>
                      <p className="font-mono text-sm font-semibold text-ink">{order.orderNumber}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-faint">Total</p>
                      <p className="font-display text-sm font-bold text-ink">{formatMoney(order.total)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-faint">Date</p>
                      <p className="text-xs text-mute">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {order.payment.cardBrand && (
                      <span className="text-[11px] text-faint">
                        {order.payment.cardBrand} ···· {order.payment.last4}
                      </span>
                    )}
                    <StatusPill status={order.status} />
                  </div>
                </div>

                <ul className="divide-y divide-line">
                  {order.items.map((item) => (
                    <li key={item._id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaUrlSafe(item.thumbnail)} alt="" className="h-12 w-14 shrink-0 rounded-lg border border-line object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-medium text-ink">{item.title}</p>
                        <p className="text-xs text-faint">
                          {formatMoney(item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price)} × {item.quantity}
                        </p>
                      </div>
                      {order.status === "paid" ? (
                        <button
                          onClick={() => download(order._id, item._id, item.title)}
                          disabled={downloading === item._id}
                          className="btn btn-volt btn-sm gap-1.5"
                        >
                          {downloading === item._id ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <Download size={13} />
                          )}
                          {downloading === item._id ? "Preparing…" : "Download"}
                        </button>
                      ) : (
                        <span className="text-[11px] text-faint">unlocks after payment</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}

          {data?.pagination && (
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/buyer/purchases" query={{ status }} />
          )}
        </div>
      )}
    </>
  );
}

/* =============================== reviews ============================== */

export function BuyerReviews() {
  const [page] = usePageParam();
  const { data, isLoading, refetch } = useMyReviews({ page });
  const reviews = data?.reviews ?? [];

  const remove = async (id: string) => {
    const ok = await toast.confirm("Delete this review?", "Other buyers lose this feedback.", "Delete");
    if (!ok) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success("Review deleted");
      await refetch();
    } catch (err) {
      toast.error("Could not delete", (err as Error).message);
    }
  };

  return (
    <>
      <DashboardHeading
        eyebrow="My reviews"
        title="Feedback you've published"
        description="Reviews written on products you purchased — editable or removable any time."
      />

      {isLoading ? (
        <Spinner label="Loading reviews" />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Star size={22} />}
          title="No reviews yet"
          description="After buying a product you can rate it from the product page — your review appears here."
          action={{ href: "/dashboard/buyer/purchases", label: "Go to purchases" }}
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review._id} className="card-flat p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{review.productName}</p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <Rating value={review.rating} size={14} />
                    <span className="text-[11px] text-faint">{formatDate(review.createdAt)}</span>
                  </div>
                </div>
                <button onClick={() => remove(review._id)} className="btn btn-ghost btn-xs text-danger">
                  Delete
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-mute">{review.comment}</p>
            </div>
          ))}

          {data?.pagination && (
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/buyer/reviews" />
          )}
        </div>
      )}
    </>
  );
}
