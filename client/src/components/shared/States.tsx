import type { ReactNode } from "react";
import Link from "next/link";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="card-flat flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface-2 text-volt">
        {icon ?? <span className="text-xl">◌</span>}
      </div>
      <h3 className="mt-5 font-display text-lg font-semibold text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-mute">{description}</p>}
      {action && (
        <Link href={action.href} className="btn-volt btn btn-sm mt-5">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-mute">
      <span className="loading loading-spinner loading-md text-volt" />
      <span className="text-sm">{label}…</span>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <span className="loading loading-spinner loading-lg text-volt" />
      <p className="text-sm text-mute">Preparing your workspace…</p>
    </div>
  );
}
