"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import type { UserRole } from "@/lib/types";
import { PageLoader } from "@/components/shared/States";
import { dashboardPath } from "@/components/layout/Navbar";
import { toast } from "@/lib/toast";

/**
 * Client-side guard for protected routes.
 * - Guests are redirected to /login with a `redirect` back-link.
 * - Authenticated users with the wrong role go to /unauthorized (never to login).
 * - Blocked accounts see an explanatory screen instead of a silent loop.
 * The server re-checks every request, this only keeps the UI honest.
 */
export function RequireAuth({
  children,
  role,
}: {
  children: ReactNode;
  role?: UserRole | UserRole[];
}) {
  const { user, isAuthenticated, loading, error, signOut } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const roles = useMemo(
    () => (role ? (Array.isArray(role) ? role : [role]) : null),
    [role]
  );
  const blocked = Boolean(error && /blocked/i.test(error.message));

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, isAuthenticated, router, pathname]);

  useEffect(() => {
    if (loading || !isAuthenticated || !user || !roles) return;
    if (!roles.includes(user.role)) {
      router.replace(user.role === "buyer" && roles.includes("buyer") ? dashboardPath(user.role) : "/unauthorized");
    }
  }, [loading, isAuthenticated, user, roles, router]);

  if (loading) return <PageLoader />;

  if (blocked) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <div className="card-flat max-w-md px-8 py-10">
          <span className="text-3xl">⛔</span>
          <h1 className="mt-4 font-display text-xl font-bold text-ink">Account blocked</h1>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            {error?.message ?? "Your account has been blocked by an administrator."} Contact support
            if you think this is a mistake.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <button onClick={() => signOut()} className="btn btn-outline-dark btn-sm">
              Sign out
            </button>
            <Link href="/" className="btn-volt btn btn-sm">
              Back home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <PageLoader />;

  if (roles && user && !roles.includes(user.role)) return <PageLoader />;

  return <>{children}</>;
}

/** Silent session check for pages that only *prefer* a role (e.g. Become a Seller). */
export function useRedirectIfLoggedOut() {
  const { isAuthenticated, loading } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      toast.info("Please sign in", "You need an account to continue.");
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, isAuthenticated, router, pathname]);

  return { isAuthenticated, loading };
}
