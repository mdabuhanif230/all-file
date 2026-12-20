"use client";

import type { ReactNode } from "react";
import { Reveal } from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";

/* --------------------------- stat cards --------------------------- */

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "volt",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  accent?: "volt" | "iris" | "success" | "warning" | "danger";
}) {
  const accents = {
    volt: "bg-volt/12 text-volt",
    iris: "bg-iris/18 text-iris",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/12 text-danger",
  } as const;

  return (
    <div className="card-flat p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">{label}</p>
          <p className="mt-2 truncate font-display text-2xl font-bold text-ink md:text-[26px]">{value}</p>
          {hint && <p className="mt-1.5 truncate text-[11.5px] text-mute">{hint}</p>}
        </div>
        {icon && (
          <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", accents[accent])}>
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------- panel (card w/ head) -------------------- */

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  delay = 0,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={className}>
      <div className="card-flat flex h-full flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[11.5px] text-faint">{subtitle}</p>}
          </div>
          {action}
        </div>
        <div className="flex-1 p-5">{children}</div>
      </div>
    </Reveal>
  );
}

/* --------------------------- page heading -------------------------- */

export function DashboardHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-2 font-display text-[clamp(1.6rem,3.4vw,2.3rem)] font-bold leading-tight text-ink">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-mute">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------------------------- table shell -------------------------- */

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="table-obsidian table w-full min-w-[640px]">{children}</table>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const cls = {
    paid: "bg-success/15 text-success",
    approved: "bg-success/15 text-success",
    active: "bg-success/15 text-success",
    pending: "bg-warning/15 text-warning",
    failed: "bg-danger/12 text-danger",
    rejected: "bg-danger/12 text-danger",
    cancelled: "bg-surface-2 text-mute",
    blocked: "bg-danger/12 text-danger",
    refunded: "bg-iris/18 text-iris",
  }[status] ?? "bg-surface-2 text-mute";

  return (
    <span className={cn("inline-flex rounded-md px-2 py-1 text-[10.5px] font-bold uppercase tracking-wider", cls)}>
      {status}
    </span>
  );
}

/* --------------------------- empty rows ---------------------------- */

export function TableEmpty({ colSpan, text = "Nothing to show yet." }: { colSpan: number; text?: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-10 text-center text-sm text-faint">
        {text}
      </td>
    </tr>
  );
}
