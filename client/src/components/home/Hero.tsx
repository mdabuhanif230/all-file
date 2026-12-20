"use client";

import Link from "next/link";
import { Suspense } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Braces,
  Layers3,
  LayoutTemplate,
  PanelsTopLeft,
  Sparkles,
} from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";

const floaters = [
  { label: "UI Kit", icon: PanelsTopLeft, className: "left-[1%] top-[7%] -rotate-6", delay: 0.2 },
  { label: "Illustrations", icon: Layers3, className: "left-[0%] top-[56%] rotate-3", delay: 0.7 },
  { label: "E-Book Guide", icon: BookOpen, className: "right-[0%] top-[4%] rotate-6", delay: 1.1 },
  { label: "Pitch Deck", icon: LayoutTemplate, className: "bottom-[9%] right-[1%] -rotate-3", delay: 1.5 },
];

const categories = [
  { label: "Website Templates", icon: LayoutTemplate },
  { label: "UI Kits", icon: PanelsTopLeft },
  { label: "Source Code", icon: Braces },
  { label: "Graphics & Illustrations", icon: Layers3 },
  { label: "E-Books", icon: BookOpen },
  { label: "Presentation Templates", icon: LayoutTemplate },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f5f0ff] via-[#fbfaff] to-[var(--color-obsidian)] pb-8 pt-12 md:pb-12 md:pt-16">
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-violet-200/45 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-20 top-24 h-96 w-96 rounded-full bg-fuchsia-200/40 blur-3xl" aria-hidden />

      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
        {/* copy */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-100/70 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-volt">
            <Sparkles size={13} /> Premium Digital Marketplace
          </span>

          <h1 className="mt-5 max-w-[16ch] font-display text-[clamp(2.5rem,5.2vw,4.4rem)] font-bold leading-[1.03] tracking-[-0.055em] text-ink">
            Find Digital Assets That Move Your{" "}
            <span className="market-underline text-grad">Ideas Forward</span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-mute md:text-base">
            Templates, UI kits, code, graphics and ebooks — everything you need to build, design and
            grow.
          </p>

          <div className="mt-7 max-w-xl">
            <Suspense fallback={<div className="h-[62px] rounded-full border border-line bg-white" />}>
              <SearchBar className="!rounded-full border-line bg-white shadow-[0_18px_40px_-26px_rgba(76,29,149,0.55)]" />
            </Suspense>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/explore" className="btn btn-volt btn-md gap-2 px-6 text-sm">
              Explore Marketplaces <ArrowRight size={16} />
            </Link>
            <Link
              href="/become-seller"
              className="text-sm font-semibold text-ink underline decoration-volt/40 underline-offset-4 transition-colors hover:text-volt"
            >
              Become a Seller
            </Link>
          </div>
        </motion.div>

        {/* laptop + floating asset cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative mx-auto h-[360px] w-full max-w-[540px] sm:h-[430px] lg:h-[480px]"
          aria-hidden
        >
          <div className="absolute inset-[6%_3%] rounded-[46%_54%_45%_55%/55%_45%_55%_45%] bg-gradient-to-br from-[#e9dcff] via-[#f0e9ff] to-[#d9e8ff] opacity-90" />
          <div className="absolute right-[10%] top-[16%] h-24 w-24 rounded-full bg-white/40 blur-2xl" />

          <span className="absolute left-[14%] top-[1%] -rotate-6 font-display text-[13px] font-semibold italic text-volt/80">
            Dream. Create. Sell.
          </span>
          <svg className="absolute left-[42%] top-[8%] h-6 w-10 text-volt/60" viewBox="0 0 40 24" fill="none">
            <path d="M2 20C10 4 24 2 34 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M34 8l-7-1m7 1l-3 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>

          <motion.div
            animate={{ y: [0, -9, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[13%] top-[18%] w-[74%] rotate-[-2deg] rounded-[1.4rem] border-[7px] border-[#232334] bg-[#11111a] shadow-[0_45px_70px_-38px_rgba(76,29,149,0.75)]"
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-[0.9rem] bg-gradient-to-br from-[#161129] via-[#1b1340] to-[#0d0a18] p-4">
              <div className="absolute inset-x-0 top-0 flex items-center gap-1.5 border-b border-white/10 bg-white/5 px-3 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300/80" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300/80" />
                <span className="ml-2 text-[7px] tracking-widest text-white/35">PIXELMART / STUDIO</span>
              </div>

              <div className="relative z-10 mt-5 max-w-[62%]">
                <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-violet-300">Digital assets</span>
                <p className="mt-1 font-display text-[clamp(0.9rem,2.1vw,1.5rem)] font-bold leading-tight text-white">
                  Build Something Amazing
                </p>
                <p className="mt-1.5 text-[8px] leading-relaxed text-white/45">
                  Premium templates and UI kits for creators who ship fast.
                </p>
                <span className="mt-3 inline-flex rounded-full bg-volt px-3 py-1.5 text-[8px] font-bold text-obsidian">
                  Get Started →
                </span>
              </div>

              <div className="absolute -right-6 bottom-[-18%] h-[78%] w-[52%] rounded-full bg-[radial-gradient(circle_at_35%_35%,#a78bfa,#6d28d9_45%,#3b0764_75%)] opacity-90 blur-[1px]" />
              <div className="absolute right-[12%] top-[26%] h-16 w-16 rounded-full border border-white/20" />
              <div className="absolute right-[6%] top-[18%] h-28 w-28 rounded-full border border-white/10" />
              <Braces className="absolute right-[8%] top-[12%] text-white/50" size={18} />
            </div>

            <div className="mx-auto -mb-4 h-3 w-[112%] -translate-x-[5%] rounded-b-xl bg-gradient-to-b from-[#3a3a4c] to-[#1a1a26]" />
          </motion.div>

          {floaters.map((card) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: card.delay }}
              className={`absolute z-20 flex items-center gap-2 rounded-xl border border-white bg-white/95 px-3 py-2 shadow-[0_18px_34px_-20px_rgba(76,29,149,0.6)] backdrop-blur ${card.className}`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-volt">
                <card.icon size={16} />
              </span>
              <span className="font-display text-[11px] font-semibold text-ink">{card.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* category shortcuts */}
      <div className="container-x relative mt-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
            >
              <Link
                href={`/explore?category=${encodeURIComponent(category.label.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-"))}`}
                className="market-card flex h-full min-h-[92px] flex-col items-center justify-center gap-2 px-2 py-4 text-center"
              >
                <category.icon size={22} strokeWidth={1.7} className="text-volt" />
                <span className="text-[11px] font-semibold leading-tight text-ink">{category.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
