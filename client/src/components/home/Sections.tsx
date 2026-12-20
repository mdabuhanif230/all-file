"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Download,
  Gift,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { EmptyState } from "@/components/shared/States";
import { useCreators, useFeaturedReviews, useHomeList } from "@/lib/queries";
import type { Product } from "@/lib/types";
import { initials, mediaUrlSafe } from "@/lib/utils";
import { MarketProductCard, TrendingCard } from "./MarketCards";

/* ------------------------------ shared bits ----------------------------- */

function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel,
}: {
  title: string;
  subtitle: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <Reveal className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="relative pl-3">
        <span className="absolute left-0 top-1 h-6 w-1 rounded-full bg-volt" aria-hidden />
        <h2 className="market-title">{title}</h2>
        <p className="mt-1 text-[13px] text-mute">{subtitle}</p>
      </div>
      <Link href={href} className="market-link">
        {linkLabel} <ArrowRight size={14} />
      </Link>
    </Reveal>
  );
}

function ProductSkeleton() {
  return (
    <div className="market-card overflow-hidden">
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2 p-3.5">
        <div className="skeleton h-2.5 w-16" />
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3 w-20" />
      </div>
    </div>
  );
}

/* --------------------------- featured products -------------------------- */

export function FeaturedSection() {
  const { data, isLoading, isError } = useHomeList("featured");
  const products: Product[] = data?.products ?? [];

  return (
    <section className="market-section container-x">
      <SectionHeading
        title="Featured Products"
        subtitle="Handpicked premium digital products"
        href="/explore?sort=rating"
        linkLabel="View All Products"
      />
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : isError || products.length === 0 ? (
        <EmptyState
          title="Nothing featured yet"
          description="Approved products will show up here as soon as sellers publish them."
          action={{ href: "/explore", label: "Browse marketplace" }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {products.map((product, i) => (
            <Reveal key={product._id} delay={Math.min(i * 0.05, 0.3)}>
              <MarketProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/* --------------------------- trending products -------------------------- */

export function TrendingSection() {
  const { data, isLoading } = useHomeList("trending");
  const products: Product[] = data?.products ?? [];

  return (
    <section className="market-section container-x">
      <SectionHeading
        title="Trending Products"
        subtitle="Most popular assets this month"
        href="/explore?sort=popular"
        linkLabel="View All"
      />
      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="market-card h-[68px] rounded-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState title="No trending assets yet" description="Popular products will appear here automatically." />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, i) => (
            <Reveal key={product._id} delay={Math.min(i * 0.05, 0.3)}>
              <TrendingCard product={product} index={i} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------------------- featured creators ------------------------- */

export function CreatorsSection() {
  const { data, isLoading } = useCreators();
  const creators = data?.creators ?? [];

  return (
    <section className="market-section container-x">
      <SectionHeading
        title="Featured Creators"
        subtitle="Top creators on PixelMart"
        href="/explore"
        linkLabel="View All"
      />
      <div className="market-card flex flex-wrap items-center justify-between gap-4 px-6 py-6">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="skeleton h-14 w-14 rounded-full" />
                <div className="skeleton h-3 w-16" />
              </div>
            ))
          : creators.slice(0, 6).map((creator, i) => (
              <div key={creator._id} className="flex items-center gap-4">
                <Link href={`/creators/${creator._id}`} className="group flex w-[92px] flex-col items-center text-center">
                  <span className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mediaUrlSafe(creator.user.image) || `https://picsum.photos/seed/${creator._id}/120/120`}
                      alt={creator.user.name}
                      className="h-14 w-14 rounded-full border-2 border-white object-cover shadow-md transition-transform group-hover:scale-105"
                    />
                    <BadgeCheck size={16} className="absolute -bottom-0.5 -right-0.5 rounded-full bg-white text-volt" />
                  </span>
                  <span className="mt-2 text-[11px] font-semibold text-ink">{creator.user.name}</span>
                  <span className="text-[10px] text-mute">{creator.productCount} Products</span>
                </Link>
                {i < Math.min(creators.length, 6) - 1 && (
                  <span className="hidden text-faint/50 sm:block" aria-hidden>
                    •
                  </span>
                )}
              </div>
            ))}
      </div>
    </section>
  );
}

/* ----------------------------- why choose ------------------------------- */

const reasons = [
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    text: "Your transactions are safe.",
  },
  {
    icon: Zap,
    title: "Instant Downloads",
    text: "Get your files instantly.",
  },
  {
    icon: Wrench,
    title: "Creator-Friendly Tools",
    text: "Grow your business easily.",
  },
  {
    icon: Info,
    title: "Transparent Product Info",
    text: "Know what you're buying.",
  },
];

export function WhySection() {
  return (
    <section className="market-section container-x">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_2fr] lg:items-center">
        <Reveal>
          <h2 className="market-title">Why Choose PixelMart?</h2>
          <p className="mt-2 text-[13px] text-mute">A better marketplace for digital creators and buyers.</p>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, i) => (
            <Reveal key={reason.title} delay={i * 0.05}>
              <div className="flex items-start gap-3">
                <span className="market-icon-tile shrink-0">
                  <reason.icon size={18} />
                </span>
                <div>
                  <h3 className="text-[12.5px] font-semibold text-ink">{reason.title}</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-mute">{reason.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ reviews --------------------------------- */

export function ReviewsSection() {
  const { data, isLoading } = useFeaturedReviews();
  const reviews = data?.reviews ?? [];

  return (
    <section className="market-section container-x">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="market-title">Customer Reviews</h2>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-mute">
            <span className="flex text-warning">
              {Array.from({ length: 5 }).map((_, i) => (
                <Sparkles key={i} size={11} className="fill-warning" />
              ))}
            </span>
            Trusted by 50+ happy customers
          </p>
        </div>
        <Link href="/explore?sort=rating" className="market-link">
          View All Reviews <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="market-card h-[168px] p-5">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton mt-4 h-3 w-full" />
              </div>
            ))
          : reviews.slice(0, 4).map((review, i) => (
              <Reveal key={review._id} delay={i * 0.05}>
                <figure className="market-card flex h-full flex-col p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-200 to-fuchsia-200 text-[11px] font-bold text-volt">
                      {initials(review.reviewerName)}
                    </span>
                    <span className="font-display text-[12.5px] font-semibold text-ink">{review.reviewerName}</span>
                  </div>
                  <div className="mt-2 flex gap-0.5 text-warning">
                    {Array.from({ length: 5 }).map((_, star) => (
                      <span
                        key={star}
                        className={`text-[13px] leading-none ${star < Math.round(review.rating) ? "text-warning" : "text-line"}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <blockquote className="mt-2 flex-1 text-[11.5px] leading-relaxed text-mute">
                    {review.comment}
                  </blockquote>
                  <figcaption className="mt-3 border-t border-line pt-2.5 text-[10px] text-faint">
                    on {review.productName}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
      </div>
    </section>
  );
}

/* ---------------------------- how it works ------------------------------ */

const steps = [
  {
    icon: Search,
    title: "Discover",
    text: "Browse thousands of digital assets.",
  },
  {
    icon: ShieldCheck,
    title: "Purchase Securely",
    text: "Use our secure payment system.",
  },
  {
    icon: Download,
    title: "Download Instantly",
    text: "Your files are right there after checkout.",
  },
];

export function HowItWorks() {
  return (
    <section className="market-section container-x">
      <h2 className="market-title">How It Works</h2>
      <p className="mt-1 text-[13px] text-mute">Get started in just 3 simple steps</p>

      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {steps.map((step, i) => (
          <Reveal key={step.title} delay={i * 0.07}>
            <div className="relative flex items-start gap-4 rounded-2xl border border-line bg-white px-5 py-6">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-volt font-display text-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <step.icon size={19} className="text-volt" />
                <h3 className="mt-2 text-[13px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-1 text-[11.5px] leading-relaxed text-mute">{step.text}</p>
              </div>
              {i < steps.length - 1 && (
                <ArrowRight size={18} className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-volt md:block" />
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- seller CTA ------------------------------- */

export function SellerCTA() {
  return (
    <section className="market-section pb-16 container-x">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#4c1d95] via-[#6d28d9] to-[#8b5cf6] px-6 py-10 md:px-12 md:py-12">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full border border-white/10" />
          <div className="relative flex flex-wrap items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <span className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/12 sm:flex">
                <Gift size={38} className="text-amber-200" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-white md:text-3xl">Become a Seller</h2>
                <p className="mt-1 max-w-md text-[13px] text-white/75">
                  Share your creativity with the world and start earning today!
                </p>
              </div>
            </div>
            <Link
              href="/become-seller"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-volt shadow-lg transition-transform hover:translate-x-1"
            >
              Start Selling <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
