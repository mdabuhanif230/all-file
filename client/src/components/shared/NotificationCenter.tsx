"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bell, Check, PackageCheck, Sparkles, TriangleAlert } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useNotifications } from "@/lib/queries";
import { api } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";

const fallbackUpdates: NotificationItem[] = [
  {
    _id: "welcome",
    recipient: "",
    title: "Welcome to PixelMart",
    message: "Explore products, save favorites and discover work from independent creators.",
    type: "info",
    href: "/explore",
    read: true,
    createdAt: new Date().toISOString(),
  },
];

export function NotificationCenter() {
  const { isAuthenticated, loading } = useSession();
  const { data, refetch } = useNotifications(isAuthenticated);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !panelRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const notifications = isAuthenticated
    ? (data?.notifications ?? [])
    : fallbackUpdates;
  const unreadCount = isAuthenticated ? (data?.unreadCount ?? 0) : 0;

  const markAllAsRead = async () => {
    if (!isAuthenticated) return;
    await api.patch("/notifications/read-all");
    await refetch();
  };

  const openNotification = async (notification: NotificationItem) => {
    setOpen(false);
    if (isAuthenticated && !notification.read) {
      await api.patch(`/notifications/${notification._id}/read`).catch(() => undefined);
      await refetch();
    }
  };

  const iconFor = (type: NotificationItem["type"]) => {
    if (type === "order") return <PackageCheck size={15} />;
    if (type === "warning") return <TriangleAlert size={15} />;
    if (type === "success" || type === "application") return <Check size={15} />;
    return <Sparkles size={15} />;
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="btn btn-ghost btn-sm btn-circle relative border border-line text-mute hover:text-ink"
        aria-label={unreadCount ? `PixelMart updates, ${unreadCount} unread` : "PixelMart updates"}
        aria-expanded={open}
        aria-haspopup="dialog"
        disabled={loading}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-volt px-1 text-[9px] font-bold text-obsidian">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label="PixelMart updates"
          className="absolute right-0 top-[calc(100%+0.65rem)] z-[70] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-4">
            <div>
              <p className="flex items-center gap-2 font-display text-sm font-bold text-ink">
                <Sparkles size={15} className="text-volt" /> PixelMart updates
              </p>
              <p className="mt-1 text-xs text-faint">Account and marketplace activity</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-volt transition-colors hover:bg-volt/10"
              >
                <Check size={13} /> Mark read
              </button>
            )}
          </div>

          <ul className="max-h-[min(24rem,65vh)] overflow-y-auto">
            {notifications.length === 0 ? (
              <li className="px-5 py-8 text-center">
                <Bell size={20} className="mx-auto text-faint" />
                <p className="mt-2 text-sm font-semibold text-ink">You&apos;re all caught up</p>
                <p className="mt-1 text-xs text-mute">New account activity will appear here.</p>
              </li>
            ) : (
              notifications.map((notification) => (
                <li key={notification._id} className="border-b border-line last:border-b-0">
                  <Link
                    href={notification.href || "/explore"}
                    onClick={() => openNotification(notification)}
                    className="flex gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-volt/10 text-volt">
                      {iconFor(notification.type)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-ink">{notification.title}</span>
                        {!notification.read && isAuthenticated && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-volt" aria-label="Unread" />
                        )}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-mute">{notification.message}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-faint">
                        View update <ArrowUpRight size={11} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </section>
      )}
    </div>
  );
}
