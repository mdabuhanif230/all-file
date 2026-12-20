"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import { dashboardPath } from "@/components/layout/Navbar";
import { api, clearToken } from "@/lib/api";
import { safeRedirectPath } from "@/lib/utils";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

function LoginView() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirectPath(params.get("redirect"));
  const { refetch } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [googleConfigError, setGoogleConfigError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/settings", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load social login settings.");
        return response.json();
      })
      .then((settings: { googleEnabled?: boolean }) => {
        if (active) setGoogleEnabled(settings.googleEnabled === true);
      })
      .catch(() => {
        if (active) setGoogleConfigError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const afterAuth = async () => {
    clearToken();
    await refetch();
    const me = await api.get<{ user: { role: string } }>("/me");
    router.replace(redirect ?? dashboardPath(me.user.role));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.warning("Missing fields", "Please enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) throw new Error(error.message ?? "Sign in failed");
    } catch (err) {
      toast.error("Login failed", (err as Error).message);
      setBusy(false);
      return;
    }

    try {
      toast.success("Welcome back!", "Signed in successfully.");
      await afterAuth();
    } catch (err) {
      toast.error("Signed in, but account could not be loaded", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirect || "/dashboard",
      });
      if (error) throw new Error(error.message ?? "Google sign-in failed");
    } catch (err) {
      toast.error("Google sign-in failed", (err as Error).message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your PixelMart account to continue."
      footer={
        <>
          New to PixelMart?{" "}
          <Link href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"} className="font-semibold text-volt">
            Create an account
          </Link>
        </>
      }
    >
      {googleEnabled && (
        <>
          <button onClick={google} disabled={busy} className="btn btn-outline-dark btn-md w-full gap-2.5">
            <GoogleIcon /> Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-faint">
            <span className="h-px flex-1 bg-line" /> or with email <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      {googleConfigError && (
        <p role="status" className="mb-4 text-center text-xs text-faint">
          Google sign-in settings could not be loaded. Email sign-in is still available.
        </p>
      )}

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label-dark mb-1.5 block">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>

        <div>
          <label htmlFor="password" className="label-dark mb-1.5 block">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-dark h-11 w-full px-4 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-mute"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={busy} className="btn btn-volt btn-md w-full gap-2">
          {busy ? <span className="loading loading-spinner loading-xs" /> : <LogIn size={16} />}
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-faint">
        Use your registered email and password to sign in.
      </p>
    </AuthCard>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginView />
    </Suspense>
  );
}
