"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Ban,
  Check,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { DashboardHeading, Panel, StatCard, StatusPill, TableWrap } from "@/components/dashboard/parts";
import { BarsChart, DonutChart, TrendChart } from "@/components/dashboard/charts";
import { EmptyState, Spinner } from "@/components/shared/States";
import { Rating } from "@/components/shared/Rating";
import { Pagination } from "@/components/shared/Pagination";
import {
  useAdminApplications,
  useAdminOrders,
  useAdminPayments,
  useAdminProducts,
  useAdminReviews,
  useAdminStats,
  useAdminUsers,
} from "@/lib/queries";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { usePageParam } from "@/lib/usePageParam";
import { formatDate, formatMoney, cn } from "@/lib/utils";

/* ============================== overview ============================== */

export function AdminOverview() {
  const { data, isLoading } = useAdminStats();
  const stats = data?.stats;

  if (isLoading) return <Spinner label="Loading admin console" />;

  return (
    <>
      <DashboardHeading
        eyebrow="Admin console"
        title="Marketplace overview"
        description="Users, moderation queue, revenue and platform health — aggregation-powered, no client math."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats?.totalUsers ?? 0} icon={<Users size={19} />} hint={`${stats?.totalSellers ?? 0} sellers · ${stats?.totalBuyers ?? 0} buyers`} />
        <StatCard label="Products" value={stats?.totalProducts ?? 0} icon={<Package size={19} />} accent="iris" hint={`${stats?.pendingApprovals ?? 0} awaiting approval`} />
        <StatCard label="Orders" value={stats?.totalOrders ?? 0} icon={<ShoppingBag size={19} />} accent="success" hint="Paid orders on record" />
        <StatCard label="Gross revenue" value={formatMoney(stats?.grossRevenue ?? 0)} icon={<DollarSign size={19} />} accent="warning" hint={`Commission earned: ${formatMoney(stats?.platformCommission ?? 0)}`} />
      </div>

      {(stats?.pendingSellerApplications ?? 0) > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning/10 px-5 py-3.5">
          <p className="flex items-center gap-2 text-sm text-warning">
            <Store size={16} /> {stats?.pendingSellerApplications} seller application(s) waiting for your decision.
          </p>
          <Link href="/dashboard/admin/sellers" className="btn btn-warning btn-xs">
            Review queue
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel title="Revenue trend" subtitle="Gross order value per month (last 6 months)">
          <TrendChart data={data?.monthly ?? []} dataKey="revenue" color="#cbff3d" formatter={(v) => `$${v}`} />
        </Panel>
        <Panel title="New registrations" subtitle="Accounts created per month" delay={0.05}>
          <TrendChart data={data?.registrations ?? []} dataKey="count" color="#8b5cf6" />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Products by category" subtitle="Catalogue distribution">
          <BarsChart data={data?.categoryDistribution ?? []} labelKey="_id" valueKey="value" />
        </Panel>
        <Panel title="Roles" subtitle="How the community splits" delay={0.05}>
          <DonutChart data={(data?.roleCounts ?? []).map((r) => ({ name: r.role, value: r.count }))} nameKey="name" valueKey="value" />
        </Panel>
      </div>
    </>
  );
}

/* ================================ users =============================== */

export function AdminUsers() {
  const [page, setPage] = usePageParam();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const { data, isLoading, refetch } = useAdminUsers({ page, q: q || undefined, role, status });
  const [busyId, setBusyId] = useState("");

  const changeRole = async (id: string, nextRole: string, name: string) => {
    const ok = await toast.confirm(`Change ${name}'s role to ${nextRole}?`, "Role changes take effect immediately.", "Change role");
    if (!ok) return;
    setBusyId(id);
    try {
      const res = await api.patch<{ message: string }>(`/admin/users/${id}/role`, { role: nextRole });
      toast.success("Role updated", res.message);
      await refetch();
    } catch (err) {
      toast.error("Could not change role", (err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  const toggleBlock = async (id: string, blocked: boolean, name: string) => {
    const ok = await toast.confirm(
      blocked ? `Block ${name}?` : `Unblock ${name}?`,
      blocked ? "They lose access to every protected feature immediately." : "Access is restored right away.",
      blocked ? "Block" : "Unblock"
    );
    if (!ok) return;
    setBusyId(id);
    try {
      const res = await api.patch<{ message: string }>(`/admin/users/${id}/block`, { blocked });
      toast.success(blocked ? "User blocked" : "User unblocked", res.message);
      await refetch();
    } catch (err) {
      toast.error("Action failed", (err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  const users = data?.users ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="Users"
        title="Manage accounts"
        description="Search, change roles within the three allowed values, and block or unblock accounts."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search name or email…"
            aria-label="Search users"
            className="input-dark h-9 w-full pl-9 pr-3.5 text-sm sm:w-72"
          />
        </div>
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="input-dark h-9 px-3 text-sm" aria-label="Filter by role">
          {["all", "buyer", "seller", "admin"].map((r) => <option key={r} value={r}>{r === "all" ? "All roles" : r}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-dark h-9 px-3 text-sm" aria-label="Filter by status">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
        <span className="ml-auto text-xs text-faint">{data?.pagination.total ?? 0} users</span>
      </div>

      {/* live role snapshot — turns the user list into a mini admin overview */}
      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:max-w-2xl">
        {([
          { role: "admin", Icon: ShieldCheck, accent: "text-volt" },
          { role: "seller", Icon: Store, accent: "text-iris" },
          { role: "buyer", Icon: Users, accent: "text-success" },
        ] as const).map(({ role, Icon, accent }) => (
          <div
            key={role}
            className="group relative overflow-hidden rounded-xl border border-line bg-surface px-3 py-2.5 transition-colors hover:border-volt/30"
          >
            <span className={`absolute -right-5 -top-7 size-16 rounded-full opacity-[0.07] blur-xl transition-opacity group-hover:opacity-20 ${accent} bg-current`} />
            <div className="relative flex items-center gap-2">
              <Icon size={14} className={accent} />
              <span className="font-display text-lg font-bold leading-none text-ink">
                {data?.roleCounts?.find((c) => c._id === role)?.count ?? 0}
              </span>
            </div>
            <p className="relative mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">{role}s</p>
          </div>
        ))}
      </div>

      <Panel title="User list" subtitle="Role and access controls are enforced server-side on every request">
        {isLoading ? (
          <Spinner label="Loading users" />
        ) : users.length === 0 ? (
          <EmptyState title="No users match" description="Try a different search or filter." />
        ) : (
          <TableWrap>
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                <th className="pb-3">User</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Joined</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t border-line">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-iris/20 text-[11px] font-bold text-ink">
                        {user.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={user.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          user.name?.[0]?.toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                        <p className="truncate text-[11px] text-faint">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3">
                    <select
                      value={user.role}
                      disabled={busyId === user._id}
                      onChange={(e) => changeRole(user._id, e.target.value, user.name)}
                      className="input-dark h-8 px-2 text-xs"
                      aria-label={`Role for ${user.name}`}
                    >
                      {["buyer", "seller", "admin"].map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="py-3">
                    <StatusPill status={user.isBlocked ? "blocked" : "active"} />
                  </td>
                  <td className="py-3 text-xs text-faint">{formatDate(user.createdAt)}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => toggleBlock(user._id, !user.isBlocked, user.name)}
                      disabled={busyId === user._id}
                      className={cn("btn btn-xs gap-1", user.isBlocked ? "btn-outline-dark text-success" : "btn-outline-dark text-danger")}
                    >
                      {busyId === user._id ? <span className="loading loading-spinner loading-xs" /> : user.isBlocked ? <UserCheck size={12} /> : <Ban size={12} />}
                      {user.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}

        {data?.pagination && users.length > 0 && (
          <div className="mt-4">
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/admin/users" query={{ q, role, status }} />
          </div>
        )}
      </Panel>
    </>
  );
}

/* =========================== seller requests ========================== */

export function AdminSellers() {
  const [page, setPage] = usePageParam();
  const [status, setStatus] = useState("pending");
  const { data, isLoading, refetch } = useAdminApplications({ page, status });
  const [busyId, setBusyId] = useState("");

  const decide = async (id: string, next: "approved" | "rejected", storeName: string) => {
    let note = "";
    if (next === "rejected") {
      const result = await toast.prompt("Rejection reason", `Tell ${storeName} what to fix.`, "Reject");
      if (result === null) return;
      note = String(result).trim();
      if (note.length < 5) return toast.warning("Too short", "Provide at least 5 characters.");
    } else {
      const ok = await toast.confirm(`Approve ${storeName}?`, "Their role flips to seller immediately.", "Approve");
      if (!ok) return;
    }

    setBusyId(id);
    try {
      const res = await api.patch<{ message: string }>(`/admin/applications/${id}`, { status: next, note });
      toast.success("Decision saved", res.message);
      await refetch();
    } catch (err) {
      toast.error("Action failed", (err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  const applications = data?.applications ?? [];
  const counts = new Map((data?.counts ?? []).map((c) => [c._id, c.count]));

  return (
    <>
      <DashboardHeading
        eyebrow="Seller requests"
        title="Application moderation"
        description="Approve flips the applicant's role to seller; rejection requires a written note."
        action={
          <div className="flex gap-1.5">
            {["pending", "approved", "rejected", "all"].map((s) => (
              <button
                key={s}
                onClick={() => { setStatus(s); setPage(1); }}
                className={cn("btn btn-xs rounded-lg px-2.5 text-xs", status === s ? "btn-volt" : "btn-outline-dark")}
              >
                {s}{counts.has(s) && ` · ${counts.get(s)}`}
              </button>
            ))}
          </div>
        }
      />

      {isLoading ? (
        <Spinner label="Loading applications" />
      ) : applications.length === 0 ? (
        <EmptyState icon={<Store size={22} />} title="Queue is clear" description={`No ${status} applications right now.`} />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const user = typeof app.user === "object" ? app.user : null;
            return (
              <div key={app._id} className="card-flat p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-iris/20 text-sm font-bold text-ink">
                      {user?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={user.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        (user?.name ?? "A")[0]?.toUpperCase()
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-[15px] font-semibold text-ink">{app.storeName}</h3>
                        <StatusPill status={app.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-faint">
                        {user?.name} · {user?.email} · applied {formatDate(app.createdAt)}
                      </p>
                      <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-mute">{app.storeDescription}</p>
                      <div className="mt-2.5 flex flex-wrap gap-4 text-[11.5px] text-faint">
                        {app.contactPhone && <span>Phone: {app.contactPhone}</span>}
                        {app.website && <span className="truncate">{app.website}</span>}
                      </div>
                      {app.status === "rejected" && app.reviewNote && (
                        <p className="mt-3 rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">
                          <strong>Rejection note:</strong> {app.reviewNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {app.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => decide(app._id, "approved", app.storeName)}
                        disabled={busyId === app._id}
                        className="btn btn-volt btn-sm gap-1.5"
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        onClick={() => decide(app._id, "rejected", app.storeName)}
                        disabled={busyId === app._id}
                        className="btn btn-outline-dark btn-sm gap-1.5 text-danger"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data?.pagination && applications.length > 0 && (
        <div className="mt-5">
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/admin/sellers" query={{ status }} />
        </div>
      )}
    </>
  );
}

/* ============================== products ============================== */

export function AdminProducts() {
  const [page, setPage] = usePageParam();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("pending");
  const { data, isLoading, refetch } = useAdminProducts({ page, q: q || undefined, status });
  const [busyId, setBusyId] = useState("");

  const moderate = async (id: string, next: "approved" | "rejected" | "archived", name: string) => {
    let rejectionReason = "";
    if (next === "rejected") {
      const result = await toast.prompt("Rejection reason", `Why is “${name}” being rejected?`, "Reject");
      if (result === null) return;
      rejectionReason = String(result).trim();
      if (rejectionReason.length < 5) return toast.warning("Too short", "Provide at least 5 characters.");
    } else if (next !== "approved") {
      const ok = await toast.confirm(`Archive “${name}”?`, "It disappears from the marketplace.", "Archive");
      if (!ok) return;
    }

    setBusyId(id);
    try {
      const res = await api.patch<{ message: string }>(`/admin/products/${id}/status`, { status: next, rejectionReason });
      toast.success("Product updated", res.message);
      await refetch();
    } catch (err) {
      toast.error("Action failed", (err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  const products = data?.products ?? [];
  const counts = new Map((data?.byStatus ?? []).map((c) => [c._id, c.count]));

  return (
    <>
      <DashboardHeading
        eyebrow="Products"
        title="Catalogue moderation"
        description="Approve listings, reject with a note, or archive anything that breaks the rules."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search products…"
            aria-label="Search products"
            className="input-dark h-9 w-full pl-9 pr-3.5 text-sm sm:w-64"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["pending", "approved", "rejected", "archived", "all"].map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={cn("btn btn-xs rounded-lg px-2.5 text-xs", status === s ? "btn-volt" : "btn-outline-dark")}
            >
              {s}{counts.has(s) && ` · ${counts.get(s)}`}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Spinner label="Loading products" />
      ) : products.length === 0 ? (
        <EmptyState icon={<Package size={22} />} title="Nothing to review" description={`No ${status} products found.`} />
      ) : (
        <div className="space-y-4">
          {products.map((product) => {
            // admin list populates seller as a document; the shared type says string
            const sellerRaw = product.seller as unknown;
            const seller = sellerRaw && typeof sellerRaw === "object"
              ? (sellerRaw as { name?: string; email?: string })
              : null;
            return (
              <div key={product._id} className="card-flat flex flex-wrap items-center gap-4 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.thumbnail} alt="" className="h-16 w-20 shrink-0 rounded-lg border border-line object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="line-clamp-1 font-display text-sm font-semibold text-ink">{product.name}</h3>
                    <StatusPill status={product.status ?? "pending"} />
                  </div>
                  <p className="mt-1 truncate text-xs text-faint">
                    {seller ? `${seller.name} · ${seller.email}` : "unknown seller"} · {product.categoryName} · {formatMoney(product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-[11.5px] text-mute">
                    <Rating value={product.ratingAvg} size={12} />
                    <span>{product.totalSales ?? 0} sales</span>
                    <span className="text-faint">file: {product.fileType}</span>
                  </div>
                  {product.status === "rejected" && product.rejectionReason && (
                    <p className="mt-2 text-[11.5px] text-danger">Note: {product.rejectionReason}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={`/products/${product._id}`} className="btn btn-outline-dark btn-xs">
                    View
                  </Link>
                  {product.status !== "approved" && (
                    <button
                      onClick={() => moderate(product._id, "approved", product.name)}
                      disabled={busyId === product._id}
                      className="btn btn-volt btn-xs gap-1"
                    >
                      <CheckCircle2 size={12} /> Approve
                    </button>
                  )}
                  {product.status !== "rejected" && (
                    <button
                      onClick={() => moderate(product._id, "rejected", product.name)}
                      disabled={busyId === product._id}
                      className="btn btn-outline-dark btn-xs gap-1 text-danger"
                    >
                      <X size={12} /> Reject
                    </button>
                  )}
                  {product.status !== "archived" && (
                    <button
                      onClick={() => moderate(product._id, "archived", product.name)}
                      disabled={busyId === product._id}
                      className="btn btn-ghost btn-xs text-faint"
                    >
                      Archive
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data?.pagination && products.length > 0 && (
        <div className="mt-5">
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/admin/products" query={{ q, status }} />
        </div>
      )}
    </>
  );
}

/* =============================== orders =============================== */

export function AdminOrders() {
  const [page, setPage] = usePageParam();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const { data, isLoading } = useAdminOrders({ page, q: q || undefined, status });

  const orders = data?.orders ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="Orders"
        title="Order search & audit"
        description="Search by order number, buyer email or name — filters run server-side."
        action={
          <Link href="/dashboard/admin/payments" className="btn btn-outline-dark btn-sm gap-1.5">
            <CreditCard size={14} /> Payment log
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Order # or buyer email…"
            aria-label="Search orders"
            className="input-dark h-9 w-full pl-9 pr-3.5 text-sm sm:w-72"
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-dark h-9 px-3 text-sm" aria-label="Filter orders">
          {["all", "paid", "pending", "failed", "cancelled"].map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>)}
        </select>
        <span className="ml-auto text-xs text-faint">{data?.pagination.total ?? 0} orders</span>
      </div>

      <Panel title="Orders" subtitle="Full lifecycle: pending → paid / failed / cancelled">
        {isLoading ? (
          <Spinner label="Loading orders" />
        ) : orders.length === 0 ? (
          <EmptyState icon={<ShoppingBag size={22} />} title="No orders match" description="Adjust the search or status filter." />
        ) : (
          <TableWrap>
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                <th className="pb-3">Order #</th>
                <th className="pb-3">Buyer</th>
                <th className="pb-3">Items</th>
                <th className="pb-3">Total</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const buyer = typeof order.buyer === "object" ? order.buyer : null;
                return (
                  <tr key={order._id} className="border-t border-line">
                    <td className="py-3 font-mono text-xs text-mute">{order.orderNumber}</td>
                    <td className="py-3">
                      <p className="text-sm text-ink">{buyer?.name ?? "—"}</p>
                      <p className="text-[11px] text-faint">{buyer?.email ?? ""}</p>
                    </td>
                    <td className="py-3 text-sm text-mute">{order.items.length}</td>
                    <td className="py-3 text-sm font-semibold text-ink">{formatMoney(order.total)}</td>
                    <td className="py-3"><StatusPill status={order.status} /></td>
                    <td className="py-3 text-xs text-faint">{formatDate(order.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}

        {data?.pagination && orders.length > 0 && (
          <div className="mt-4">
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/admin/orders" query={{ q, status }} />
          </div>
        )}
      </Panel>
    </>
  );
}

/* ============================== payments ============================== */

export function AdminPayments() {
  const [page, setPage] = usePageParam();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const { data, isLoading } = useAdminPayments({ page, q: q || undefined, status });

  const payments = data?.payments ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="Payments"
        title="Gateway audit log"
        description="Every transaction with card details, amount and validation state."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Transaction or order id…"
            aria-label="Search payments"
            className="input-dark h-9 w-full pl-9 pr-3.5 text-sm sm:w-72"
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-dark h-9 px-3 text-sm" aria-label="Filter payments">
          {["all", "paid", "unpaid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>)}
        </select>
        <span className="ml-auto text-xs text-faint">{data?.pagination.total ?? 0} records</span>
      </div>

      <Panel title="Transactions" subtitle="Source of truth for payment support queries">
        {isLoading ? (
          <Spinner label="Loading payments" />
        ) : payments.length === 0 ? (
          <EmptyState icon={<CreditCard size={22} />} title="No transactions match" description="Adjust the filters above." />
        ) : (
          <TableWrap>
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                <th className="pb-3">Order</th>
                <th className="pb-3">Transaction</th>
                <th className="pb-3">Buyer</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Card</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => {
                const buyer = typeof payment.buyer === "object" ? payment.buyer : null;
                return (
                  <tr key={payment._id} className="border-t border-line">
                    <td className="py-3 font-mono text-xs text-mute">{payment.orderNumber}</td>
                    <td className="max-w-[190px] truncate py-3 font-mono text-[11px] text-faint">{payment.transactionId}</td>
                    <td className="py-3">
                      <p className="text-sm text-ink">{buyer?.name ?? "—"}</p>
                      <p className="text-[11px] text-faint">{buyer?.email ?? ""}</p>
                    </td>
                    <td className="py-3 text-sm font-semibold text-ink">{formatMoney(payment.amount)}</td>
                    <td className="py-3 text-xs text-mute">{payment.cardBrand ? `${payment.cardBrand} ···· ${payment.last4}` : "—"}</td>
                    <td className="py-3"><StatusPill status={payment.status} /></td>
                    <td className="py-3 text-xs text-faint">{formatDate(payment.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}

        {data?.pagination && payments.length > 0 && (
          <div className="mt-4">
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/admin/payments" query={{ q, status }} />
          </div>
        )}
      </Panel>
    </>
  );
}

/* =============================== reviews ============================== */

export function AdminReviews() {
  const [page, setPage] = usePageParam();
  const [q, setQ] = useState("");
  const [rating, setRating] = useState("");
  const { data, isLoading, refetch } = useAdminReviews({ page, q: q || undefined, rating: rating || undefined });
  const [busyId, setBusyId] = useState("");

  const remove = async (id: string, name: string) => {
    const result = await toast.prompt("Moderation reason", `Why remove ${name}'s review?`, "Remove");
    if (result === null) return;
    const reason = String(result).trim();
    if (reason.length < 5) return toast.warning("Too short", "Provide at least 5 characters.");

    setBusyId(id);
    try {
      const res = await api.delete<{ message: string }>(`/reviews/admin/${id}`, { body: { reason } });
      toast.success("Review removed", res.message);
      await refetch();
    } catch (err) {
      toast.error("Action failed", (err as Error).message);
    } finally {
      setBusyId("");
    }
  };

  const reviews = data?.reviews ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="Reviews"
        title="Review moderation"
        description="Remove abusive or fraudulent reviews — removal is soft, with a recorded reason."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search reviewer or product…"
            aria-label="Search reviews"
            className="input-dark h-9 w-full pl-9 pr-3.5 text-sm sm:w-64"
          />
        </div>
        <div className="flex gap-1.5">
          {["", "5", "4", "3", "2", "1"].map((r) => (
            <button
              key={r || "all"}
              onClick={() => { setRating(r); setPage(1); }}
              className={cn("btn btn-xs rounded-lg px-2.5 text-xs", rating === r ? "btn-volt" : "btn-outline-dark")}
            >
              {r ? `${r}★` : "all"}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-faint">{data?.pagination.total ?? 0} reviews</span>
      </div>

      {isLoading ? (
        <Spinner label="Loading reviews" />
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews match" description="Adjust the search or rating filter." />
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review._id} className={cn("card-flat p-4", review.isRemoved && "opacity-60")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-semibold text-ink">{review.reviewerName}</span>
                    <Rating value={review.rating} size={13} />
                    <span className="text-[11px] text-faint">{formatDate(review.createdAt)}</span>
                    {review.isRemoved && <StatusPill status="cancelled" />}
                  </div>
                  <p className="mt-1.5 text-[11.5px] text-faint">on {review.productName}</p>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{review.comment}</p>
                  {review.isRemoved && review.removalReason && (
                    <p className="mt-2 rounded-lg bg-danger/10 px-3 py-2 text-[11.5px] text-danger">
                      Removed: {review.removalReason}
                    </p>
                  )}
                </div>
                {!review.isRemoved && (
                  <button
                    onClick={() => remove(review._id, review.reviewerName)}
                    disabled={busyId === review._id}
                    className="btn btn-outline-dark btn-xs gap-1 text-danger"
                  >
                    {busyId === review._id ? <span className="loading loading-spinner loading-xs" /> : <Trash2 size={12} />}
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {data?.pagination && reviews.length > 0 && (
        <div className="mt-5">
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} basePath="/dashboard/admin/reviews" query={{ q, rating }} />
        </div>
      )}
    </>
  );
}
