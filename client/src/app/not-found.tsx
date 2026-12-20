import Link from "next/link";
import { Compass, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="glow-volt pointer-events-none absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full" aria-hidden />

      <div className="relative">
        <span className="font-display text-[clamp(5rem,16vw,9rem)] font-bold leading-none text-grad">404</span>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink md:text-3xl">
          This page slipped out of the catalogue
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-mute">
          The link may be outdated, or the product was removed by a moderator. Either way, there&apos;s
          plenty more waiting in the marketplace.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-volt btn-md gap-2 px-6">
            <Compass size={16} /> Back to home
          </Link>
          <Link href="/explore" className="btn btn-outline-dark btn-md gap-2 px-6">
            <SearchX size={16} /> Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
