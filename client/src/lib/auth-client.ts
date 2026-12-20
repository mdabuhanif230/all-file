"use client";

import { useEffect, useState } from "react";
import { createAuthClient } from "better-auth/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, clearToken } from "@/lib/api";
import type { SessionUser } from "@/lib/types";

export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_APP_URL ??
    (typeof window !== "undefined" ? window.location.origin : process.env.BETTER_AUTH_URL),
});

/**
 * Session from Better Auth + role/status from MongoDB (through the Express API),
 * so dashboards always render the current server-side truth.
 */
export function useSession() {
  const queryClient = useQueryClient();
  const {
    data: session,
    isLoading: sessionLoading,
    error: sessionError,
    refetch: refetchSession,
  } = useSessionQuery();

  const query = useQuery({
    queryKey: ["me", session?.user?.id ?? "guest"],
    queryFn: async () => {
      if (!session?.user) return null;
      const res = await api.get<{ user: SessionUser }>("/me");
      return res.user;
    },
    enabled: Boolean(session?.user),
    staleTime: 60_000,
    retry: false,
  });

  const user = query.data ?? null;
  const loading = sessionLoading || (Boolean(session?.user) && query.isLoading);

  const refetch = async () => {
    const result = await refetchSession({ throwOnError: true });
    if (!result.data?.user) throw new Error("No active session was found.");
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    return result.data;
  };

  const signOut = async () => {
    await authClient.signOut().catch(() => undefined);
    clearToken();
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    queryClient.clear();
  };

  return {
    session,
    user,
    // A session *error* (network/server) must not hold the loader forever —
    // treat it like "signed out" so RequireAuth can route the user properly.
    loading,
    isAuthenticated: Boolean(session?.user),
    error: (query.error as Error | null) ?? (sessionError as Error | null) ?? null,
    signOut,
    refetch,
  };
}

function useSessionQuery() {
  return useQuery({
    queryKey: ["better-auth-session"],
    queryFn: async () => {
      const { data, error } = await authClient.getSession();
      if (error) throw error;
      return data;
    },
    staleTime: 30_000,
    retry: false,
  });
}

/** Convenience: true while we still know nothing about auth (prevents route flicker). */
export function useAuthReady() {
  const { loading } = useSession();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mount flag for hydration safety
  useEffect(() => setMounted(true), []);
  return mounted && !loading;
}
