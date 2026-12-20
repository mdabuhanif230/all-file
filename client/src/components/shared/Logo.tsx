import { cn } from "@/lib/utils";

/** PixelMart mark — a 3×3 pixel grid where one tile is "volt" lime. */
export function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
    >
      <rect x="2" y="2" width="36" height="36" rx="10" fill="#121218" stroke="#24242e" />
      <rect x="9" y="9" width="7.5" height="7.5" rx="2" fill="#cbff3d" />
      <rect x="19.5" y="9" width="7.5" height="7.5" rx="2" fill="#2e2e3a" />
      <rect x="30" y="9" width="1.5" height="7.5" rx="0.75" fill="#8b5cf6" />
      <rect x="9" y="19.5" width="7.5" height="7.5" rx="2" fill="#2e2e3a" />
      <rect x="19.5" y="19.5" width="7.5" height="7.5" rx="2" fill="#cbff3d" opacity="0.55" />
      <rect x="30" y="19.5" width="1.5" height="7.5" rx="0.75" fill="#2e2e3a" />
      <rect x="9" y="30" width="7.5" height="1.5" rx="0.75" fill="#2e2e3a" />
      <rect x="19.5" y="30" width="7.5" height="1.5" rx="0.75" fill="#8b5cf6" />
      <rect x="30" y="30" width="1.5" height="1.5" rx="0.75" fill="#cbff3d" />
    </svg>
  );
}

export function LogoWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo />
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-ink">
          Pixel<span className="text-volt">Mart</span>
        </span>
      )}
    </span>
  );
}
