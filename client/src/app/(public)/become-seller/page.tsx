"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Store, XCircle, Rocket, Percent, ShieldCheck, BarChart3 } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { useSellerApplication } from "@/lib/queries";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Reveal } from "@/components/shared/Reveal";
import { formatDate, cn } from "@/lib/utils";
import { dashboardPath } from "@/components/layout/Navbar";

const perks = [
  { icon: <Percent size={18} />, title: "Keep 90%", text: "Only a flat 10% platform commission per sale — no listing fees." },
  { icon: <BarChart3 size={18} />, title: "Live analytics", text: "Monthly sales and earnings charts computed from real orders." },
  { icon: <ShieldCheck size={18} />, title: "Moderated marketplace", text: "Every listing is reviewed, so buyers trust what they buy." },
  { icon: <Rocket size={18} />, title: "Instant payouts to you", text: "Earnings update the moment a Stripe payment verifies." },
];

function SellerApplicationForm() {
  const { data, isLoading, refetch } = useSellerApplication();
  const application = data?.application ?? null;

  const [form, setForm] = useState({ storeName: "", storeDescription: "", contactPhone: "", website: "" });
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.storeName.trim().length < 3) return toast.warning("Store name", "At least 3 characters.");
    if (form.storeDescription.trim().length < 20)
      return toast.warning("Description", "Tell buyers more — at least 20 characters.");
    setBusy(true);
    try {
      const res = await api.post<{ message: string }>("/applications", {
        storeName: form.storeName.trim(),
        storeDescription: form.storeDescription.trim(),
        contactPhone: form.contactPhone.trim(),
        website: form.website.trim(),
      });
      toast.success("Application submitted", res.message);
      await refetch();
    } catch (err) {
      toast.error("Could not submit", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return <div className="skeleton h-72 w-full rounded-2xl" />;
  }

  if (application) {
    const statusStyle = {
      pending: { icon: <Clock size={18} />, cls: "text-warning", label: "Pending review" },
      approved: { icon: <CheckCircle2 size={18} />, cls: "text-success", label: "Approved" },
      rejected: { icon: <XCircle size={18} />, cls: "text-danger", label: "Rejected" },
    }[application.status];

    return (
      <div className="card-flat p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="eyebrow">Your application</span>
            <h3 className="mt-2 font-display text-xl font-bold text-ink">{application.storeName}</h3>
          </div>
          <span className={cn("flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold", statusStyle.cls)}>
            {statusStyle.icon} {statusStyle.label}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-mute">{application.storeDescription}</p>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          <div className="card-flat px-4 py-3">
            <dt className="text-[11px] uppercase tracking-wider text-faint">Submitted</dt>
            <dd className="mt-1 text-ink">{formatDate(application.createdAt)}</dd>
          </div>
          {application.contactPhone && (
            <div className="card-flat px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-faint">Phone</dt>
              <dd className="mt-1 text-ink">{application.contactPhone}</dd>
            </div>
          )}
          {application.website && (
            <div className="card-flat px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-faint">Website</dt>
              <dd className="mt-1 truncate text-ink">{application.website}</dd>
            </div>
          )}
        </dl>

        {application.status === "rejected" && application.reviewNote && (
          <div className="mt-5 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            <strong className="font-semibold">Admin note:</strong> {application.reviewNote}
          </div>
        )}

        {application.status === "pending" && (
          <p className="mt-5 flex items-center gap-2 text-sm text-mute">
            <Clock size={14} className="text-warning" /> Our team usually reviews applications within 48 hours.
          </p>
        )}

        {application.status === "approved" && (
          <Link href={dashboardPath("seller")} className="btn btn-volt btn-md mt-6 gap-2">
            Open Seller Dashboard <Rocket size={16} />
          </Link>
        )}

        {application.status === "rejected" && (
          <p className="mt-5 text-sm text-mute">
            You can update your details and{" "}
            <button
              onClick={() => refetch()}
              className="font-semibold text-volt underline-offset-2 hover:underline"
            >
              reapply
            </button>{" "}
            once you&apos;ve addressed the note.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-flat space-y-5 p-6 md:p-8">
      <div>
        <h3 className="font-display text-xl font-bold text-ink">Apply to sell</h3>
        <p className="mt-1.5 text-sm text-mute">Fill in your store details — an admin reviews every application.</p>
      </div>

      <div>
        <label htmlFor="storeName" className="label-dark mb-1.5 block">
          Store name *
        </label>
        <input
          id="storeName"
          value={form.storeName}
          onChange={(e) => set("storeName", e.target.value)}
          placeholder="e.g. Nebula Studio"
          className="input-dark h-11 w-full px-4 text-sm"
          maxLength={120}
        />
      </div>

      <div>
        <label htmlFor="storeDescription" className="label-dark mb-1.5 block">
          Store description *
        </label>
        <textarea
          id="storeDescription"
          value={form.storeDescription}
          onChange={(e) => set("storeDescription", e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="What do you create, and who is it for?"
          className="input-dark w-full px-4 py-3 text-sm"
        />
        <p className="mt-1 text-right text-[11px] text-faint">{form.storeDescription.length}/1000</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="label-dark mb-1.5 block">
            Contact phone
          </label>
          <input
            id="phone"
            value={form.contactPhone}
            onChange={(e) => set("contactPhone", e.target.value)}
            placeholder="+8801…"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>
        <div>
          <label htmlFor="website" className="label-dark mb-1.5 block">
            Portfolio / website
          </label>
          <input
            id="website"
            type="url"
            value={form.website}
            onChange={(e) => set("website", e.target.value)}
            placeholder="https://…"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>
      </div>

      <button type="submit" disabled={busy} className="btn btn-volt btn-md w-full gap-2">
        {busy ? <span className="loading loading-spinner loading-xs" /> : <Store size={16} />}
        {busy ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}

function RoleGate() {
  const { user } = useSession();
  const role = user?.role ?? "buyer";

  if (role === "seller") {
    return (
      <div className="container-x py-24">
        <div className="card-flat mx-auto max-w-lg px-8 py-12 text-center">
          <Store size={34} className="mx-auto text-volt" />
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">You&apos;re already a seller</h1>
          <p className="mt-2 text-sm text-mute">Your store is live — manage products and earnings from the dashboard.</p>
          <Link href={dashboardPath("seller")} className="btn btn-volt btn-md mt-6">
            Open Seller Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (role === "admin") {
    return (
      <div className="container-x py-24">
        <div className="card-flat mx-auto max-w-lg px-8 py-12 text-center">
          <ShieldCheck size={34} className="mx-auto text-volt" />
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">Admin accounts don&apos;t sell</h1>
          <p className="mt-2 text-sm text-mute">Use the admin dashboard to moderate the marketplace instead.</p>
          <Link href={dashboardPath("admin")} className="btn btn-volt btn-md mt-6">
            Open Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <SellerFlow />;
}

function SellerFlow() {
  return (
      <div className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="glow-iris pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full" aria-hidden />

        <div className="container-x relative py-14 md:py-20">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Become a seller</span>
            <h1 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-[1.06] text-ink">
              Your files deserve a <span className="text-grad">storefront</span>
            </h1>
            <p className="mt-4 text-[15.5px] leading-relaxed text-mute">
              Apply once, get reviewed by our admin team, and start publishing products to thousands
              of buyers — with analytics, moderation and payouts handled for you.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_460px]">
            <Reveal className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {perks.map((perk) => (
                  <div key={perk.title} className="card-quiet p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-volt/12 text-volt">
                      {perk.icon}
                    </span>
                    <h3 className="mt-4 font-display text-[15px] font-semibold text-ink">{perk.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-mute">{perk.text}</p>
                  </div>
                ))}
              </div>

              <ol className="card-flat divide-y divide-line p-5 text-sm">
                {[
                  "Submit your store name and description",
                  "Admin reviews your application (usually < 48h)",
                  "Role changes to Seller automatically on approval",
                  "Upload products — each listing is moderated before going live",
                ].map((step, i) => (
                  <li key={step} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-iris/18 font-display text-xs font-bold text-iris">
                      {i + 1}
                    </span>
                    <span className="text-mute">{step}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={0.1}>
              <SellerApplicationForm />
            </Reveal>
          </div>
        </div>
      </div>
  );
}

export default function BecomeSellerPage() {
  return (
    <RequireAuth>
      <RoleGate />
    </RequireAuth>
  );
}
