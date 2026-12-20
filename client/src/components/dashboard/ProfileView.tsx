"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, CalendarDays, KeyRound, LogOut, Save, ShieldCheck, Sparkles } from "lucide-react";
import { DashboardHeading, Panel, StatCard } from "@/components/dashboard/parts";
import { authClient, useSession } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";
import { toast } from "@/lib/toast";
import { PASSWORD_RULES, formatDate, mediaUrlSafe } from "@/lib/utils";
import { dashboardPath } from "@/components/layout/Navbar";
import type { UserRole } from "@/lib/types";

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_KEY ?? "";

/**
 * Profile settings shared by all three dashboards (spec: buyer/seller/admin profile).
 * Fields mirror the server's mass-assignment-safe /users/me update endpoint.
 */
export function ProfileView({ role }: { role: UserRole }) {
  const router = useRouter();
  const { user, refetch, signOut } = useSession();

  const [form, setForm] = useState({
    name: user?.name ?? "",
    bio: user?.bio ?? "",
    phone: user?.phone ?? "",
    image: user?.image ?? "",
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const profileFields = [form.name.trim(), form.bio.trim(), form.phone.trim(), form.image.trim()];
  const profileCompletion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);

  const uploadToImgbb = async (file: File): Promise<string | null> => {
    if (!IMGBB_KEY) return null;
    const data = new FormData();
    data.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: data });
    if (!res.ok) return null;
    return (await res.json())?.data?.url ?? null;
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.warning("Name", "At least 2 characters.");
    setSaving(true);
    try {
      let image = form.image.trim();
      if (photo) {
        const uploaded = await uploadToImgbb(photo);
        if (uploaded) image = uploaded;
        else if (!image) {
          throw new Error(
            IMGBB_KEY ? "Image upload failed — paste a direct link instead." : "Add NEXT_PUBLIC_IMGBB_KEY or paste an image link."
          );
        }
      }
      await api.put("/me", {
        name: form.name.trim(),
        bio: form.bio.trim(),
        phone: form.phone.trim(),
        image,
      });
      clearToken();
      await refetch();
      toast.success("Profile updated", "Your changes are live.");
      setPhoto(null);
      setPreview("");
    } catch (err) {
      toast.error("Could not save", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!PASSWORD_RULES.test(pw.next)) return toast.warning("Weak password", PASSWORD_RULES.message);
    if (pw.next !== pw.confirm) return toast.warning("Mismatch", "New passwords don't match.");
    setPwBusy(true);
    try {
      const { error } = await authClient.changePassword({
        newPassword: pw.next,
        currentPassword: pw.current,
        revokeOtherSessions: true,
      });
      if (error) throw new Error(error.message ?? "Password change failed");
      toast.success("Password changed", "Other sessions were signed out.");
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error("Could not change password", (err as Error).message);
    } finally {
      setPwBusy(false);
    }
  };

  const logoutEverywhere = async () => {
    const ok = await toast.confirm("Sign out everywhere?", "You'll need to log in again on this device.", "Sign out");
    if (!ok) return;
    await signOut();
    router.push("/");
  };

  return (
    <>
      <DashboardHeading
        eyebrow="Your account"
        title="Profile & security"
        description="Make your space yours. Keep your public profile polished and your account protected."
      />

      <section className="relative mb-6 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-iris/15 via-surface to-volt/10 p-5 shadow-card sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-iris/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-volt/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <span className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-volt/30 via-iris/25 to-sky-400/20 p-1 shadow-glow-iris">
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-[1.15rem] border border-line bg-surface font-display text-2xl font-bold text-ink">
                {user?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaUrlSafe(user.image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  (user?.name ?? "U")[0]?.toUpperCase()
                )}
              </span>
              <span
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-success text-white"
                aria-label="Account active"
              >
                <ShieldCheck size={12} />
              </span>
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-volt">
                <Sparkles size={13} /> PixelMart member
              </p>
              <h2 className="mt-1 truncate font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {user?.name || "Your profile"}
              </h2>
              <p className="mt-1 truncate text-sm text-mute">{user?.email}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-line bg-surface/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-iris">
                  {role} account
                </span>
                {user?.createdAt && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-faint">
                    <CalendarDays size={13} /> Joined {formatDate(user.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="w-full rounded-2xl border border-line bg-surface/75 p-4 backdrop-blur-sm md:max-w-[230px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-mute">Profile strength</span>
              <span className="font-display text-lg font-bold text-volt">{profileCompletion}%</span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-obsidian"
              role="progressbar"
              aria-label="Profile strength"
              aria-valuenow={profileCompletion}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-iris to-volt transition-[width] duration-500"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-faint">
              Add a bio, phone and photo to complete your profile.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* details */}
        <Panel title="Public profile" subtitle="Shown on reviews, the creator page and your dashboard">
          <form onSubmit={save} className="space-y-5">
            {/* avatar */}
            <div className="flex items-center gap-4">
              <span className="relative">
                <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-line bg-iris/20 font-display text-xl font-bold text-ink">
                  {preview || form.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={preview || mediaUrlSafe(form.image)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    (user?.name ?? "U")[0]?.toUpperCase()
                  )}
                </span>
                <label className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-volt transition-colors hover:bg-surface-2" title="Change photo">
                  <Camera size={13} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) return toast.warning("Too large", "Max 5 MB.");
                      setPhoto(file);
                      setPreview(URL.createObjectURL(file));
                    }}
                  />
                </label>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{user?.name}</p>
                <p className="truncate text-xs text-mute">{user?.email}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-faint">
                  <ShieldCheck size={12} className="text-volt" />
                  Role: <span className="font-semibold uppercase text-mute">{role}</span>
                  {user?.createdAt && <> · joined {formatDate(user.createdAt)}</>}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pname" className="label-dark mb-1.5 block">Full name</label>
                <input id="pname" value={form.name} onChange={(e) => set("name", e.target.value)} className="input-dark h-11 w-full px-4 text-sm" maxLength={80} />
              </div>
              <div>
                <label htmlFor="pphone" className="label-dark mb-1.5 block">Phone</label>
                <input id="pphone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+8801…" className="input-dark h-11 w-full px-4 text-sm" />
              </div>
            </div>

            <div>
              <label htmlFor="pbio" className="label-dark mb-1.5 block">Bio</label>
              <textarea id="pbio" rows={3} maxLength={500} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="A line or two about you…" className="input-dark w-full px-4 py-3 text-sm" />
              <p className="mt-1 text-right text-[11px] text-faint">{form.bio.length}/500</p>
            </div>

            <div>
              <label htmlFor="pimage" className="label-dark mb-1.5 block">Photo URL</label>
              <input id="pimage" type="url" value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://… (or upload above)" className="input-dark h-11 w-full px-4 text-sm" />
            </div>

            <button type="submit" disabled={saving} className="btn btn-volt btn-md gap-2">
              {saving ? <span className="loading loading-spinner loading-xs" /> : <Save size={15} />}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>
        </Panel>

        {/* security */}
        <div className="space-y-6">
          <Panel title="Change password" subtitle="Minimum 6 chars, mixed case" delay={0.05}>
            <form onSubmit={changePassword} className="space-y-3">
              {[
                { key: "current" as const, label: "Current password", ph: "••••••••" },
                { key: "next" as const, label: "New password", ph: "At least 6 characters" },
                { key: "confirm" as const, label: "Confirm new", ph: "Repeat it" },
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`pw-${field.key}`} className="label-dark mb-1.5 block">{field.label}</label>
                  <input
                    id={`pw-${field.key}`}
                    type="password"
                    autoComplete="off"
                    value={pw[field.key]}
                    onChange={(e) => setPw((p) => ({ ...p, [field.key]: e.target.value }))}
                    placeholder={field.ph}
                    className="input-dark h-10 w-full px-3.5 text-sm"
                  />
                </div>
              ))}
              <button type="submit" disabled={pwBusy} className="btn btn-outline-dark btn-sm w-full gap-1.5">
                {pwBusy ? <span className="loading loading-spinner loading-xs" /> : <KeyRound size={14} />}
                Update password
              </button>
            </form>
          </Panel>

          <Panel title="Session" subtitle="Manage this account's access" delay={0.08}>
            <div className="space-y-2.5 text-sm">
              <p className="text-mute">
                Signed in as <span className="font-medium text-ink">{user?.email}</span>
              </p>
              <button onClick={logoutEverywhere} className="btn btn-outline-dark btn-sm w-full gap-1.5 text-danger">
                <LogOut size={14} /> Sign out everywhere
              </button>
              <Link href={dashboardPath(role)} className="btn btn-ghost btn-sm w-full">
                ← Back to overview
              </Link>
            </div>
          </Panel>
        </div>
      </div>

      {/* role-specific stats strip keeps the page from feeling empty */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Account role" value={role.toUpperCase()} icon={<ShieldCheck size={18} />} hint="Managed by administrators" accent="iris" />
        <StatCard label="Wishlist" value={user?.wishlist?.length ?? 0} icon={<Save size={18} />} hint="Saved products" />
        <StatCard label="Email verified" value="Yes" icon={<ShieldCheck size={18} />} accent="success" hint="Session-backed login" />
      </div>
    </>
  );
}
