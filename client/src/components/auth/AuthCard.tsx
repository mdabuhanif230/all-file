import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/shared/Logo";

/** Split layout shared by Login & Register — keeps both pages visually identical. */
export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="glow-volt pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full" aria-hidden />
      <div className="glow-iris pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full" aria-hidden />

      <div className="container-x relative flex min-h-[calc(100vh-64px)] items-center justify-center py-10 md:py-14">
        <div className="grid w-full max-w-5xl items-stretch gap-6 lg:grid-cols-[.92fr_1.08fr] lg:gap-10">
          <section className="relative hidden min-h-[620px] overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-iris/15 via-surface to-volt/10 p-8 lg:flex lg:flex-col lg:justify-between xl:p-10">
            <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-iris/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-volt/10 blur-3xl" />
            <Link href="/" className="relative flex w-fit items-center gap-2.5">
              <Logo size={36} />
              <span className="font-display text-xl font-bold text-ink">
                Pixel<span className="text-volt">Mart</span>
              </span>
            </Link>

            <div className="relative py-10">
              <span className="eyebrow">Good work deserves good tools</span>
              <h2 className="mt-4 max-w-md font-display text-4xl font-bold leading-[1.04] tracking-[-0.045em] text-ink xl:text-5xl">
                Make room for your next <span className="text-grad">big idea.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-mute">
                Discover practical digital goods from independent creators and keep everything you
                love in one creative space.
              </p>

              <div className="mt-8 rounded-2xl border border-line bg-surface/75 p-4 shadow-card backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-faint">
                    <Sparkles size={14} className="text-volt" /> Creator collection
                  </span>
                  <BadgeCheck size={16} className="text-success" />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { icon: Layers3, label: "Design" },
                    { icon: ShieldCheck, label: "Secure" },
                    { icon: ArrowUpRight, label: "Instant" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="rounded-xl border border-line bg-obsidian/60 px-2 py-3 text-center">
                      <Icon size={17} className="mx-auto text-volt" />
                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-mute">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="relative text-xs text-faint">A marketplace built around the people who make.</p>
          </section>

          <div className="flex w-full flex-col justify-center">
            <Link href="/" className="mb-5 flex items-center justify-center gap-2.5 lg:hidden">
              <Logo size={34} />
              <span className="font-display text-lg font-bold text-ink">
                Pixel<span className="text-volt">Mart</span>
              </span>
            </Link>

            <div className="card-flat rounded-[1.6rem] p-6 shadow-card sm:p-8">
              <div className="mb-6">
                <span className="eyebrow">Your creative space</span>
                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">{title}</h1>
                <p className="mt-2 text-sm leading-relaxed text-mute">{subtitle}</p>
              </div>
              {children}
            </div>

            <p className="mt-5 text-center text-sm text-mute">{footer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
