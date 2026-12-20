"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/components/layout/Navbar";
import { PageLoader } from "@/components/shared/States";

export function DashboardIndexRedirect() {
  const { user, loading, isAuthenticated } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/dashboard");
      return;
    }
    router.replace(dashboardPath(user?.role));
  }, [loading, isAuthenticated, user, router]);

  return <PageLoader />;
}
