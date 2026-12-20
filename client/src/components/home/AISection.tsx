"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Cpu, Send, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { Reveal } from "@/components/shared/Reveal";
import { ProductCard } from "@/components/shared/ProductCard";
import { toast } from "@/lib/toast";
import { useHomeList } from "@/lib/queries";
import type { Product } from "@/lib/types";
import { mediaUrlSafe } from "@/lib/utils";

interface AiResponse {
  success: boolean;
  source: "ai" | "local";
  reason: string;
  query: string;
  products: Product[];
}

/**
 * AI-powered product recommendation banner (mandatory AI integration).
 * Calls POST /api/ai/recommend on the Express backend — the AI key stays
 * server-side, and failures degrade gracefully with clear feedback.
 */
export function AISection() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<AiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: featured } = useHomeList("featured");
  const recommended: Product[] = (featured?.products ?? []).slice(0, 4);

  const ask = async (text?: string) => {
    const q = (text ?? query).trim();
    if (q.length < 2) {
      toast.warning("A bit more detail", "Describe what you're looking for (at least 2 characters).");
      return;
    }
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await api.post<AiResponse>("/ai/recommend", { query: q, limit: 6 });
      setData(res);
      if (!res.products.length) {
        setError(`No close matches for “${q}” — try a broader description.`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "The AI engine is unavailable right now.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="market-section container-x">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-r from-[#f0e8ff] via-[#f7f3ff] to-[#e8f1ff] px-6 py-8 md:px-10 md:py-10">
          <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/50 blur-2xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-violet-200/40 blur-3xl" aria-hidden />

          <div className="relative grid gap-8 lg:grid-cols-[0.5fr_1.4fr_0.9fr] lg:items-center">
            {/* robot + speech bubble */}
            <div className="relative mx-auto h-32 w-36" aria-hidden>
              <span className="absolute left-1/2 top-1 h-4 w-1 -translate-x-1/2 rounded bg-volt" />
              <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-volt" />
              <div className="absolute inset-x-3 bottom-3 top-4 rounded-[2rem] border border-violet-200 bg-gradient-to-b from-white to-violet-100 shadow-[0_18px_36px_-24px_rgba(76,29,149,0.7)]">
                <div className="absolute left-1/2 top-6 flex -translate-x-1/2 gap-4">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-300/70 shadow-inner">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-300/70 shadow-inner">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
                  </span>
                </div>
                <span className="absolute bottom-5 left-1/2 h-2 w-8 -translate-x-1/2 rounded-b-full bg-violet-300" />
              </div>
              <span className="absolute -top-1 left-0 whitespace-nowrap rounded-full border border-violet-100 bg-white px-3 py-1.5 text-[10px] font-semibold text-volt shadow-md">
                Ask PixelMart AI
              </span>
            </div>

            {/* copy + search */}
            <div className="text-center lg:text-left">
              <h2 className="font-display text-[clamp(1.35rem,2.6vw,1.9rem)] font-bold leading-tight tracking-[-0.035em] text-ink">
                Find the Perfect Asset with AI
              </h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-mute">
                Tell us what you need, and get personalized recommendations from the live catalogue.
              </p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void ask();
                }}
                className="mx-auto mt-5 flex max-w-xl items-center gap-2 rounded-full border border-violet-100 bg-white p-1.5 shadow-lg lg:mx-0"
              >
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Ask the AI for product recommendations"
                  placeholder="I need a clean SaaS dashboard UI kit"
                  className="h-10 w-full flex-1 bg-transparent px-4 text-[13px] text-ink outline-none placeholder:text-faint"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Get AI recommendations"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-volt text-white transition-transform hover:scale-105 disabled:opacity-60"
                >
                  {loading ? <Cpu size={16} className="animate-pulse" /> : <Send size={16} />}
                </button>
              </form>
            </div>

            {/* recommended thumbnails */}
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <Sparkles size={13} className="text-volt" /> Recommended for you:
              </p>
              <div className="grid grid-cols-4 gap-2">
                {recommended.map((product, i) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="aspect-square overflow-hidden rounded-xl border border-white bg-white shadow-sm"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mediaUrlSafe(product.thumbnail)}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* recommendation results */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-10 text-mute"
            >
              <span className="loading loading-spinner loading-lg text-volt" />
              <p className="flex items-center gap-2 text-sm">
                <Cpu size={14} className="text-volt" /> Analyzing the live catalogue…
              </p>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="mx-auto flex max-w-xl items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm text-amber-700"
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {data && !loading && data.products.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <p className="mb-5 flex flex-wrap items-center justify-center gap-2 text-sm text-mute">
                <span
                  className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${
                    data.source === "ai" ? "bg-volt/12 text-volt" : "bg-iris/12 text-iris"
                  }`}
                >
                  {data.source === "ai" ? "AI match" : "Local ranking"}
                </span>
                {data.reason}
              </p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.products.map((product, i) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <ProductCard product={product} className="h-full" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
