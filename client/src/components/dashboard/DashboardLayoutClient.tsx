"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  PencilLine,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { RequireAuth } from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/components/layout/Navbar";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";
import { DashboardDate } from "@/components/dashboard/dateStamp";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

/** Role → sidebar items. Same source of truth as the navbar dashboard link. */
const menus: Record<UserRole, NavItem[]> = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: <ShoppingBag size={17} /> },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: <Heart size={17} /> },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: <Star size={17} /> },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: <Settings size={17} /> },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { href: "/dashboard/seller/products/new", label: "Add Product", icon: <PencilLine size={17} /> },
    { href: "/dashboard/seller/products", label: "My Products", icon: <Package size={17} /> },
    { href: "/dashboard/seller/sales", label: "Sales", icon: <Tag size={17} /> },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: <Wallet size={17} /> },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: <Star size={17} /> },
    { href: "/dashboard/seller/profile", label: "Profile", icon: <Settings size={17} /> },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard size={17} /> },
    { href: "/dashboard/admin/users", label: "Users", icon: <Users size={17} /> },
    { href: "/dashboard/admin/sellers", label: "Seller Requests", icon: <Store size={17} /> },
    { href: "/dashboard/admin/products", label: "Products", icon: <Package size={17} /> },
    { href: "/dashboard/admin/orders", label: "Orders", icon: <ShoppingBag size={17} /> },
    { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard size={17} /> },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: <MessageSquareText size={17} /> },
    { href: "/dashboard/admin/profile", label: "Profile", icon: <Settings size={17} /> },
  ],
};

const roleBadge: Record<UserRole, { label: string; cls: string }> = {
  buyer: { label: "Buyer", cls: "bg-iris/18 text-iris" },
  seller: { label: "Seller", cls: "bg-volt/15 text-volt" },
  admin: { label: "Admin", cls: "bg-accent/15 text-accent" },
};

function SidebarContent({ role, name, email, image, onNavigate }: {
  role: UserRole;
  name?: string;
  email?: string;
  image?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = menus[role] ?? menus.buyer;

  return (
    <div className="flex h-full flex-col">
      {/* brand */}
      <Link href="/" className="flex items-center gap-2.5 border-b border-line px-5 py-4" onClick={onNavigate}>
        <Logo size={30} />
        <span className="font-display text-base font-bold text-ink">
          Pixel<span className="text-volt">Mart</span>
        </span>
        <span className="ml-auto rounded-md border border-line px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-faint">
          {role}
        </span>
      </Link>

      {/* account */}
      <div className="mx-3 mt-4 flex items-center gap-3 rounded-2xl border border-line bg-obsidian/55 px-3 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-iris/20 font-display text-xs font-bold text-ink">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            (name ?? "U")[0]?.toUpperCase()
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{name}</p>
          <p className="truncate text-[11px] text-faint">{email}</p>
        </div>
      </div>

      {/* nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Dashboard">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-faint">Workspace</p>
        {items.map((item) => {
          const active =
            item.href === `/dashboard/${role}` ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-volt/10 text-volt"
                  : "text-mute hover:bg-surface-2 hover:text-ink"
              )}
              aria-current={active ? "page" : undefined}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* footer — compact, dashboard-specific */}
      <div className="border-t border-line px-5 py-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-faint">
          <Link href="/" className="transition-colors hover:text-mute">Main site</Link>
          <span>·</span>
          <Link href="/contact" className="transition-colors hover:text-mute">Support</Link>
          <span>·</span>
          <span>© 2026</span>
        </div>
      </div>
    </div>
  );
}

function DashboardDateSlot() {
  return (
    <p className="hidden text-[11px] text-faint sm:block">
      <DashboardDate />
    </p>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close drawer when the route changes
  useEffect(() => setDrawer(false), [pathname]);

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out");
    router.push("/");
  };

  // role defaults to buyer while the session loads — RequireAuth corrects it
  const role: UserRole = user?.role ?? "buyer";

  return (
    <RequireAuth>
      <div className="flex min-h-screen bg-obsidian">
        {/* fixed sidebar (desktop) */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-surface lg:block">
          <SidebarContent role={role} name={user?.name} email={user?.email} image={user?.image} />
        </aside>

        {/* mobile drawer */}
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-obsidian/80 backdrop-blur-sm" onClick={() => setDrawer(false)} />
            <div className="absolute inset-y-0 left-0 w-72 border-r border-line bg-surface">
              <button
                onClick={() => setDrawer(false)}
                aria-label="Close menu"
                className="btn btn-circle btn-ghost absolute right-2 top-3 z-10 text-mute"
              >
                <X size={17} />
              </button>
              <SidebarContent
                role={role}
                name={user?.name}
                email={user?.email}
                image={user?.image}
                onNavigate={() => setDrawer(false)}
              />
            </div>
          </div>
        )}

        {/* main column */}
        <div className="flex min-w-0 flex-1 flex-col lg:ml-64">
          {/* dashboard navbar */}
          <header className="sticky top-0 z-30 border-b border-line bg-obsidian/90 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDrawer(true)}
                  aria-label="Open menu"
                  className="btn btn-circle btn-ghost border border-line lg:hidden"
                >
                  <Menu size={17} />
                </button>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-ink md:text-base">
                    {role === "admin" ? "Admin Console" : role === "seller" ? "Seller Studio" : "Buyer Hub"}
                  </p>
                  <DashboardDateSlot />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ThemeToggle />
                <NotificationCenter />
                <Link
                  href={role === "admin" ? "/dashboard/admin" : dashboardPath(role)}
                  className="btn btn-ghost btn-sm hidden gap-1.5 text-mute sm:flex"
                >
                  <LayoutDashboard size={14} /> Home
                </Link>
                <Link href="/" className="btn btn-outline-dark btn-sm gap-1.5">
                  <Store size={14} /> <span className="hidden sm:inline">View marketplace</span>
                </Link>
                <span className={cn("hidden rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider md:inline", roleBadge[role].cls)}>
                  {roleBadge[role].label}
                </span>
                <button onClick={handleLogout} className="btn btn-ghost btn-sm gap-1.5 text-danger" aria-label="Logout">
                  <LogOut size={15} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          {/* page content */}
          <main className="flex-1 px-4 py-7 md:px-8 md:py-9">{children}</main>

          {/* dashboard footer */}
          <footer className="border-t border-line px-4 py-4 md:px-6">
            <div className="flex flex-col items-center justify-between gap-2 text-[11px] text-faint sm:flex-row">
              <p>PixelMart Dashboard · {role.charAt(0).toUpperCase() + role.slice(1)} area</p>
              <div className="flex gap-4">
                <Link href="/terms" className="transition-colors hover:text-mute">Terms</Link>
                <Link href="/privacy" className="transition-colors hover:text-mute">Privacy</Link>
                <Link href="/contact" className="transition-colors hover:text-mute">Help</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </RequireAuth>
  );
}
