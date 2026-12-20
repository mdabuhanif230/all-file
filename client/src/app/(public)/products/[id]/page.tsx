"use client";

import { useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Download,
  Eye,
  FileArchive,
  Heart,
  Layers,
  Pencil,
  ShoppingCart,
  Tag,
  Trash2,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useProduct, useProductReviews, useToggleWishlist } from "@/lib/queries";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/store/cart";
import { toast } from "@/lib/toast";
import { Rating } from "@/components/shared/Rating";
import { Reveal } from "@/components/shared/Reveal";
import { EmptyState, Spinner } from "@/components/shared/States";
import { api } from "@/lib/api";
import { cn, discountPercent, formatDate, formatMoney, mediaUrlSafe } from "@/lib/utils";
import type { Review } from "@/lib/types";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, user, loading: authLoading } = useSession();
  const { data, isLoading, isError, error } = useProduct(id);
  const product = data?.product;

  const [active, setActive] = useState(0);
  const [qty] = useState(1);
  const addToCart = useCart((s) => s.add);
  const toggleWishlist = useToggleWishlist();
  const [buying] = useState(false);

  const gallery = useMemo(() => {
    if (!product) return [];
    return [product.thumbnail, ...(product.previews ?? [])].filter(Boolean);
  }, [product]);

  if (isLoading) return <Spinner label="Loading product" />;
  if (isError || !product) {
    return (
      <div className="container-x py-24">
        <EmptyState
          title="Product not available"
          description={(error as Error)?.message ?? "This product doesn't exist or was removed."}
          action={{ href: "/explore", label: "Back to Explore" }}
        />
      </div>
    );
  }

  const percent = discountPercent(product);
  const effective = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
  const discountAmount = Math.round((product.price - effective) * 100) / 100;

  const requireLogin = (action: string) => {
    if (!isAuthenticated) {
      toast.info("Login required", `${action} needs an account — we'll bring you right back.`);
      router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
      return false;
    }
    if (user && user.role !== "buyer") {
      toast.warning("Buyer account needed", "Purchases are available to buyer accounts. Apply for a store to sell instead.");
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!requireLogin("Adding to cart")) return;
    addToCart(product, qty);
    toast.success("Added to cart", product.name);
  };

  const handleBuyNow = () => {
    if (!requireLogin("Purchasing")) return;
    addToCart(product, qty);
    router.push("/checkout");
  };

  const handleWishlist = async () => {
    if (!requireLogin("Wishlist")) return;
    try {
      await toggleWishlist.mutateAsync({ productId: product._id, add: !product.isWishlisted });
      toast.success(product.isWishlisted ? "Removed from wishlist" : "Saved to wishlist");
    } catch (err) {
      toast.error("Could not update wishlist", (err as Error).message);
    }
  };

  return (
    <div className="container-x py-8 md:py-12">
      <Link href="/explore" className="btn btn-ghost btn-sm -ml-3 gap-1.5 text-mute">
        <ArrowLeft size={15} /> Back to Explore
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
        {/* ---------------- main column ---------------- */}
        <div>
          {/* gallery */}
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="relative aspect-[16/10] bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrlSafe(gallery[active])}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex gap-2">
                  <span className="rounded-md bg-obsidian/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-volt backdrop-blur">
                    {product.categoryName}
                  </span>
                  {percent > 0 && (
                    <span className="rounded-md bg-volt px-2.5 py-1 text-[11px] font-bold text-obsidian">
                      −{percent}%
                    </span>
                  )}
                </div>
              </div>
              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto p-3">
                  {gallery.map((src, i) => (
                    <button
                      key={src + i}
                      onClick={() => setActive(i)}
                      aria-label={`Preview image ${i + 1}`}
                      className={cn(
                        "h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                        i === active ? "border-volt" : "border-transparent opacity-60 hover:opacity-100"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaUrlSafe(src)} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* title block */}
          <Reveal delay={0.05} className="mt-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[clamp(1.6rem,3.4vw,2.4rem)] font-bold leading-tight text-ink">
                  {product.name}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-mute">
                  <Rating value={product.ratingAvg} count={product.ratingCount} size={15} />
                  <span className="flex items-center gap-1.5">
                    <Download size={14} className="text-volt" /> {product.totalSales} sales
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} /> Updated {formatDate(product.updatedAt ?? product.createdAt)}
                  </span>
                </div>
              </div>
              <button
                onClick={handleWishlist}
                className={cn(
                  "btn btn-outline-dark btn-sm gap-1.5",
                  product.isWishlisted && "border-danger/50 text-danger"
                )}
                aria-pressed={Boolean(product.isWishlisted)}
              >
                <Heart size={14} className={product.isWishlisted ? "fill-current" : ""} />
                {product.isWishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>
          </Reveal>

          {/* meta grid */}
          <Reveal delay={0.08} className="mt-6">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: <FileArchive size={15} />, label: "File type", value: product.fileType },
                { icon: <Layers size={15} />, label: "File size", value: product.fileSize || "—" },
                { icon: <Tag size={15} />, label: "Category", value: product.categoryName },
                { icon: <Eye size={15} />, label: "Previews", value: `${gallery.length} images` },
              ].map((item) => (
                <div key={item.label} className="card-flat flex items-center gap-3 px-4 py-3">
                  <span className="text-volt">{item.icon}</span>
                  <div className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-wider text-faint">{item.label}</dt>
                    <dd className="truncate text-sm font-medium text-ink">{item.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Reveal>

          {/* seller */}
          <Reveal delay={0.1} className="mt-6">
            <Link
              href={`/creators/${product.sellerInfo?._id ?? product.seller}`}
              className="card-quiet flex items-center gap-4 p-4"
            >
              <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-line bg-iris/20 font-display text-sm font-bold text-ink">
                {product.sellerInfo?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaUrlSafe(product.sellerInfo.image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  (product.sellerName ?? "S")[0]?.toUpperCase()
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  {product.sellerName ?? product.sellerInfo?.name ?? "PixelMart creator"}
                  <BadgeCheck size={14} className="text-volt" />
                </p>
                <p className="text-xs text-mute">View public profile &amp; all listings</p>
              </div>
              <span className="text-sm text-volt">→</span>
            </Link>
          </Reveal>

          {/* description */}
          <Reveal delay={0.12} className="mt-8">
            <h2 className="font-display text-lg font-semibold text-ink">About this product</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-mute">{product.shortDescription}</p>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-mute">
              {product.description}
            </p>
            {product.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-lg border border-line px-3 py-1.5 text-xs text-mute transition-colors hover:border-volt/40 hover:text-volt"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </Reveal>

          {/* reviews */}
          <div className="mt-10">
            <ReviewsBlock productId={product._id} sellerId={String(product.seller)} />
          </div>
        </div>

        {/* ---------------- purchase card ---------------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-flat overflow-hidden">
            <div className="border-b border-line bg-surface-2/60 p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-faint">Price</p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-bold text-ink">{formatMoney(effective)}</span>
                    {percent > 0 && (
                      <span className="text-sm text-faint line-through">{formatMoney(product.price)}</span>
                    )}
                  </div>
                </div>
                {percent > 0 && (
                  <span className="rounded-lg bg-volt/15 px-2.5 py-1 text-xs font-bold text-volt">
                    Save {formatMoney(discountAmount)}
                  </span>
                )}
              </div>

              {/* order summary */}
              <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between text-mute">
                  <span>Subtotal</span>
                  <span>{formatMoney(product.price * qty)}</span>
                </div>
                <div className="flex justify-between text-mute">
                  <span>Discount</span>
                  <span className={discountAmount > 0 ? "text-success" : ""}>
                    {discountAmount > 0 ? `−${formatMoney(discountAmount)}` : formatMoney(0)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-line pt-2 font-semibold text-ink">
                  <span>Final amount</span>
                  <span className="font-display text-lg">{formatMoney(effective * qty)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 p-5">
              <button
                onClick={handleBuyNow}
                disabled={authLoading || buying}
                className="btn btn-volt btn-md w-full gap-2"
              >
                <Zap size={16} /> Buy Now
              </button>
              <button onClick={handleAddToCart} className="btn btn-outline-dark btn-md w-full gap-2">
                <ShoppingCart size={16} /> Add to Cart
              </button>
              {!isAuthenticated && !authLoading && (
                <p className="pt-1 text-center text-xs text-faint">
                  Guests can browse —{" "}
                  <Link href={`/login?redirect=${encodeURIComponent(`/products/${id}`)}`} className="text-volt">
                    log in to purchase
                  </Link>
                  .
                </p>
              )}
            </div>

            <ul className="space-y-2.5 border-t border-line p-5 text-xs text-mute">
              {[
                "Instant download after payment",
                "Private, verified file delivery",
                "One review per verified purchase",
                "10% goes to the platform, 90% to the creator",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <BadgeCheck size={13} className="mt-0.5 shrink-0 text-volt" /> {line}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

function ReviewsBlock({ productId, sellerId }: { productId: string; sellerId: string }) {
  const { data, isLoading, refetch } = useProductReviews(productId);
  const { isAuthenticated, user } = useSession();
  const [editing, setEditing] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const viewerReview = data?.viewerReview ?? null;
  const canReview =
    data?.viewerCanReview && isAuthenticated && user?.role === "buyer" && !viewerReview && String(sellerId) !== String(user?.id);

  const startEdit = (review: Review) => {
    setEditing(review);
    setRating(review.rating);
    setComment(review.comment);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (comment.trim().length < 5) {
      toast.warning("Too short", "Write at least 5 characters.");
      return;
    }
    setBusy(true);
    try {
      if (editing) {
        await api.put(`/reviews/${editing._id}`, { rating, comment: comment.trim() });
        toast.success("Review updated");
      } else {
        await api.post("/reviews", { productId, rating, comment: comment.trim() });
        toast.success("Review published", "Thanks for helping other buyers!");
      }
      setComment("");
      setEditing(null);
      await refetch();
    } catch (err) {
      toast.error("Could not save review", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (review: Review) => {
    const ok = await toast.confirm("Delete this review?", "This cannot be undone.", "Delete");
    if (!ok) return;
    try {
      await api.delete(`/reviews/${review._id}`);
      toast.success("Review deleted");
      await refetch();
    } catch (err) {
      toast.error("Could not delete", (err as Error).message);
    }
  };

  const reviews = data?.reviews ?? [];

  return (
    <section aria-label="Customer reviews">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-ink">
          Reviews{" "}
          <span className="text-mute">({data?.stats.count ?? 0})</span>
        </h2>
        {data && <Rating value={data.stats.average} count={data.stats.count} size={16} />}
      </div>

      {/* form */}
      {canReview && (
        <form ref={formRef} onSubmit={submit} className="card-flat mt-5 p-5">
          <p className="text-sm font-medium text-ink">
            {editing ? "Edit your review" : "You purchased this product — share your experience"}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  onClick={() => setRating(star)}
                  className={cn(
                    "text-xl transition-transform hover:scale-110",
                    star <= rating ? "text-warning" : "text-line"
                  )}
                >
                  ★
                </button>
              ))}
            </div>
            <span className="text-sm text-mute">{rating}/5</span>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="What worked well? Any gotchas?"
            className="input-dark mt-3 w-full px-4 py-3 text-sm"
          />
          <div className="mt-3 flex gap-2">
            <button type="submit" disabled={busy} className="btn btn-volt btn-sm gap-1.5">
              {busy && <span className="loading loading-spinner loading-xs" />}
              {editing ? "Update review" : "Publish review"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setComment("");
                }}
                className="btn btn-outline-dark btn-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {!isAuthenticated && (
        <p className="mt-4 text-sm text-mute">
          <Link href={`/login?redirect=${encodeURIComponent(`/products/${productId}`)}`} className="text-volt">
            Log in
          </Link>{" "}
          to see if you can review this product.
        </p>
      )}

      {/* list */}
      <div className="mt-5 space-y-3">
        {isLoading ? (
          <Spinner label="Loading reviews" />
        ) : reviews.length === 0 ? (
          <p className="card-flat px-5 py-8 text-center text-sm text-mute">
            No reviews yet — verified purchasers can be the first.
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {reviews.map((review) => (
              <motion.figure
                key={review._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="card-flat p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-iris/20 text-xs font-bold text-ink">
                      {review.reviewerName?.[0]?.toUpperCase()}
                    </span>
                    <div>
                      <figcaption className="text-sm font-semibold text-ink">{review.reviewerName}</figcaption>
                      <p className="text-[11px] text-faint">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <Rating value={review.rating} size={13} />
                </div>
                <blockquote className="mt-3 text-sm leading-relaxed text-mute">{review.comment}</blockquote>
                {review.viewerOwns && (
                  <div className="mt-3 flex gap-2 border-t border-line pt-3">
                    <button onClick={() => startEdit(review)} className="btn btn-ghost btn-xs gap-1 text-mute">
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      onClick={() => remove(review)}
                      className="btn btn-ghost btn-xs gap-1 text-danger"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                )}
              </motion.figure>
            ))}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
