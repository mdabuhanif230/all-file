"use client";

import Link from "next/link";
import { ShieldAlert, ArrowLeft, LayoutDashboard } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/components/layout/Navbar";

/**
 * Shown when an authenticated user opens a route reserved for another role.
 * Never bounces to /login — the user is already signed in, just not allowed here.
 */
export default function UnauthorizedPage() {
  const { user, isAuthenticated } = useSession();

  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="glow-iris pointer-events-none absolute left-1/2 top-10 h-80 w-80 -translate-x-1/2 rounded-full" aria-hidden />

      <div className="relative card-flat w-full max-w-lg px-8 py-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-danger/40 bg-danger/10 text-danger">
          <ShieldAlert size={26} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-ink">Access denied</h1>
        <p className="mt-3 text-sm leading-relaxed text-mute">
          {isAuthenticated && user ? (
            <>
              You&apos;re signed in as <span className="font-semibold text-ink">{user.name}</span> with the{" "}
              <span className="rounded bg-iris/20 px-1.5 py-0.5 font-semibold uppercase text-iris">{user.role}</span>{" "}
              role, and this area is reserved for a different role.
            </>
          ) : (
            <>This area is restricted to specific roles on PixelMart.</>
          )}
        </p>
        <p className="mt-2 text-xs text-faint">
          If you believe you should have access, contact an administrator — roles are only ever
          granted through the proper approval flow.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-outline-dark btn-sm gap-1.5">
            <ArrowLeft size={14} /> Go home
          </Link>
          {isAuthenticated && user && (
            <Link href={dashboardPath(user.role)} className="btn btn-volt btn-sm gap-1.5">
              <LayoutDashboard size={14} /> My dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
