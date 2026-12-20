"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/store/cart";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";

const links = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Products", dropdown: true },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function dashboardPath(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, loading, signOut } = useSession();
  const cartCount = useCart((s) => s.lines.length);
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close menu when the route changes
  useEffect(() => setOpen(false), [pathname]);

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out", "See you again soon!");
    router.push("/");
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = term.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/92 backdrop-blur-xl">
      <div className="container-x flex h-[68px] items-center justify-between gap-5">
        {/* brand */}
        <Link href="/" className="group flex shrink-0 items-center gap-2" aria-label="PixelMart home">
          <Logo size={34} />
          <span className="font-display text-[19px] font-bold tracking-[-0.04em] text-ink transition-colors group-hover:text-volt">
            Pixel<span className="text-volt">Mart</span>
          </span>
        </Link>

        {/* desktop navigation */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                  active
                    ? "bg-volt text-white shadow-[0_8px_18px_-10px_rgba(124,58,237,0.75)]"
                    : "text-mute hover:bg-surface-2 hover:text-ink"
                )}
              >
                {link.label}
                {link.dropdown && <ChevronDown size={14} className="opacity-70" />}
              </Link>
            );
          })}
        </nav>

        {/* search + actions */}
        <div className="flex items-center gap-3">
          <form onSubmit={submitSearch} role="search" className="relative hidden md:block">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              aria-label="Search products"
              placeholder="Search products..."
              className="h-10 w-44 rounded-full border border-line bg-surface-2/70 pl-9 pr-3 text-[13px] text-ink outline-none transition-colors placeholder:text-faint focus:border-volt/60 focus:bg-white lg:w-60"
            />
          </form>

          <Link
            href="/checkout"
            className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-line text-mute transition-colors hover:border-volt/50 hover:text-volt md:flex"
            aria-label={`Cart, ${cartCount} items`}
          >
            <ShoppingCart size={17} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-volt px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {loading ? (
            <span className="skeleton hidden h-9 w-40 rounded-full lg:block" />
          ) : isAuthenticated && user ? (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href={dashboardPath(user.role)} className="text-[13.5px] font-medium text-mute hover:text-volt">
                Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <button
                  tabIndex={0}
                  className="btn btn-ghost btn-sm h-9 gap-2 px-1.5"
                  aria-label="Account menu"
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-volt/12 text-[11px] font-bold text-volt">
                      {user.name?.[0]?.toUpperCase()}
                    </span>
                  )}
                  <ChevronDown size={14} className="text-faint" />
                </button>
                <ul
                  tabIndex={0}
                  className="menu dropdown-content z-50 mt-2 w-52 rounded-xl border border-line bg-white p-2 text-ink shadow-xl"
                >
                  <li className="menu-title px-3 py-1 text-xs text-faint">{user.email}</li>
                  <li>
                    <Link href={dashboardPath(user.role)} className="gap-2 text-sm">
                      <LayoutDashboard size={15} /> Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href={`${dashboardPath(user.role)}/profile`} className="gap-2 text-sm">
                      <UserRound size={15} /> Profile
                    </Link>
                  </li>
                  <li>
                    <button onClick={handleLogout} className="gap-2 text-sm text-danger">
                      <LogOut size={15} /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-3 lg:flex">
              <Link href="/login" className="text-[13.5px] font-medium text-ink hover:text-volt">
                Login
              </Link>
              <span className="h-6 w-px bg-line" aria-hidden />
              <Link href="/register" className="btn btn-volt btn-sm px-5">
                Register
              </Link>
            </div>
          )}

          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink xl:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* mobile / tablet menu */}
      {open && (
        <div className="border-t border-line bg-white xl:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  pathname === link.href ? "bg-volt/10 text-volt" : "text-mute hover:bg-surface-2"
                )}
              >
                {link.label}
              </Link>
            ))}
            <form onSubmit={submitSearch} role="search" className="relative mt-2">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                aria-label="Search products"
                placeholder="Search products..."
                className="h-11 w-full rounded-full border border-line bg-surface-2/70 pl-9 pr-3 text-sm outline-none focus:border-volt/60"
              />
            </form>
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4">
              <Link href="/checkout" className="btn btn-outline-dark btn-sm justify-center">
                <ShoppingCart size={15} /> Cart {cartCount > 0 ? `(${cartCount})` : ""}
              </Link>
              {isAuthenticated && user ? (
                <>
                  <Link href={dashboardPath(user.role)} className="btn btn-outline-dark btn-sm justify-center">
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="btn btn-ghost btn-sm justify-center text-danger">
                    <LogOut size={15} /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-outline-dark btn-sm justify-center">
                    Login
                  </Link>
                  <Link href="/register" className="btn btn-volt btn-sm justify-center">
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
