"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, type FormEvent, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, MessageSquareQuote, PencilLine, Quote, Sparkles, Star } from "lucide-react";

import { StatusBadge, orderStatusTone } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import {
  dashboardApi,
  formatDate,
  type Order,
  type Review,
} from "@/lib/dashboard-api";

const accents = [
  "from-[#DDF6FB] border-[#B9E8F0]",
  "from-violet-100 border-violet-200",
  "from-amber-100 border-amber-200",
  "from-pink-100 border-pink-200",
];
const ratingWords = ["Tap a star", "😞 Poor", "😕 Fair", "🙂 Good", "😄 Great", "🤩 Excellent"];

export default function MyReviewsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading your reviews...</p>}>
      <ReviewsRoute />
    </Suspense>
  );
}

function ReviewsRoute() {
  const searchParams = useSearchParams();
  const orderId = searchParams?.get("orderId") ?? "";
  // Remount when the target order changes so form state never leaks between orders.
  return <ReviewsWorkspace key={orderId || "all"} orderId={orderId} />;
}

function ReviewsWorkspace({ orderId }: { orderId: string }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(0);
  const { data: session, isPending } = authClient.useSession();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [targetOrder, setTargetOrder] = useState<Order | null>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [checkingOrder, setCheckingOrder] = useState(Boolean(orderId));
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      const nextPath = orderId
        ? `/dashboard/user/reviews?orderId=${encodeURIComponent(orderId)}`
        : "/dashboard/user/reviews";
      router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
    }
  }, [isPending, orderId, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    dashboardApi
      .myReviews()
      .then((data) => {
        if (!cancelled) setReviews(data.reviews);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your reviews.");
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  useEffect(() => {
    if (!session?.user || !orderId) return;

    let cancelled = false;
    Promise.all([dashboardApi.order(orderId), dashboardApi.reviewForOrder(orderId)])
      .then(([orderData, reviewData]) => {
        if (cancelled) return;
        setTargetOrder(orderData.order);
        setExistingReview(reviewData.review);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load this order.");
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingOrder(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderId, session?.user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!orderId) return;

    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const data = await dashboardApi.createReview({
        orderId,
        rating,
        comment: comment.trim(),
      });
      setExistingReview(data.review);
      setReviews((prev) => [data.review, ...prev.filter((item) => item.orderId !== orderId)]);
      setMessage("Your review was submitted. Thank you for sharing your feedback.");
      setRating(0);
      setComment("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your review.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading your reviews...</p>;
  }

  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "–";

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 ring-1 ring-[#D7EEF4] md:p-8">
        {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25", "top-4 left-1/2 size-40 bg-amber-300/30"].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        {/* stars floating upward */}
        {!reduce &&
          [38, 48, 57, 66].map((left, i) => (
            <motion.span
              key={left}
              aria-hidden
              className="pointer-events-none absolute bottom-0 hidden md:block"
              style={{ left: `${left}%` }}
              animate={{ y: [20, -180], opacity: [0, 1, 0], rotate: [0, 180] }}
              transition={{ duration: 4 + i, delay: i * 0.9, repeat: Infinity, ease: "easeOut" }}
            >
              <Star className="size-5 fill-amber-300 text-amber-300" />
            </motion.span>
          ))}

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
              <Sparkles className="size-3.5 text-amber-500" aria-hidden /> MY REVIEWS
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Your{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">feedback</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">Reviews help other users shop with confidence.</p>
            <Link href="/dashboard/user/orders" className="mt-4 inline-flex h-11 items-center rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 text-sm font-bold text-white shadow-lg shadow-[#48CAE4]/40 hover:brightness-110">
              Browse delivered orders <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </motion.div>

          {/* swinging score tag */}
          <motion.div
            className="origin-top md:mr-6"
            animate={reduce ? undefined : { rotate: [-5, 5, -5] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <div aria-hidden className="mx-auto h-6 w-0.5 bg-[#087F98]/40" />
            <div className="rounded-3xl rounded-tr-none border-2 border-[#48CAE4] bg-white px-8 py-4 text-center shadow-lg shadow-[#48CAE4]/30">
              <span aria-hidden className="mx-auto mb-1 block size-3 rounded-full border-2 border-[#48CAE4]" />
              <p className="text-5xl font-black text-[#00252D] tabular-nums">{average}</p>
              <Star className="mx-auto h-5 w-5 fill-amber-400 text-amber-400" />
              <p className="mt-1 text-xs font-semibold text-slate-500">average of {reviews.length}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <AnimatePresence>
        {message && (
          <motion.div
            role="status"
            initial={reduce ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800"
          >
            🎉 {message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white p-5 shadow-sm md:p-6"
        >
          <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-[#48CAE4] via-violet-400 to-amber-300" />
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-[#00252D]">Reviews you have written</h2>
              <p className="mt-1 text-xs text-slate-500">{reviews.length} submitted</p>
            </div>
            <span className="grid size-11 place-items-center rounded-2xl rounded-tr-none bg-[#0096C7] text-white">
              <MessageSquareQuote className="size-5" aria-hidden />
            </span>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#B9E8F0] bg-[#FAFDFE] px-4 py-12 text-center">
              <motion.div
                className="mx-auto grid size-16 place-items-center rounded-3xl rounded-tr-none bg-linear-to-br from-[#CAF0F8] to-violet-100"
                animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, -6, 6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Star className="size-8 text-[#087F98]" aria-hidden />
              </motion.div>
              <p className="mt-4 text-sm font-bold text-[#24434C]">No reviews yet</p>
              <p className="mt-1 text-xs text-slate-500">Mark a delivered order as received, then leave a review.</p>
            </div>
          ) : (
            <ul className="max-h-[520px] space-y-3 overflow-x-hidden overflow-y-auto pr-2">
              {reviews.map((review, index) => (
                <motion.li
                  key={review._id}
                  initial={reduce ? false : { opacity: 0, x: -28 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={reduce ? undefined : { x: 6 }}
                  transition={{ delay: reduce ? 0 : Math.min(index, 8) * 0.07 }}
                  className={`relative overflow-hidden rounded-2xl rounded-tr-none border bg-linear-to-br to-white p-4 ${accents[index % accents.length]}`}
                >
                  <Quote aria-hidden className="absolute -top-2 right-2 size-16 text-[#00252D]/5" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, star) => (
                        <Star key={star} className="h-4 w-4 fill-current" />
                      ))}
                      <span className="ml-1 text-xs font-bold text-[#24434C]">{review.rating}/5</span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDate(review.createdAt)} · Order #{review.orderId.slice(-6).toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 [overflow-wrap:anywhere] text-[#24434C]">“{review.comment}”</p>
                </motion.li>
              ))}
            </ul>
          )}
        </motion.section>

        <motion.section
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="relative overflow-hidden rounded-3xl border-2 border-dashed border-[#48CAE4] bg-white p-5 shadow-sm md:p-6"
        >
          <h2 className="flex items-center gap-2 text-lg font-black text-[#00252D]">
            <PencilLine className="size-5 text-[#0096C7]" aria-hidden /> Write a review
          </h2>
          <p className="mt-1 text-xs text-slate-500">Only delivered orders can be reviewed, once per order.</p>

            {!orderId ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#9CC4CE]" />
                <p className="mt-3 text-sm font-medium text-[#24434C]">Select an order to review</p>
                <p className="mt-1 text-xs text-slate-500">
                  Choose “Review” on a delivered order in My Orders.
                </p>
                <Link
  href="/dashboard/user/orders"
  className="mt-5 inline-flex h-9 items-center justify-center rounded-md border border-[#B9E8F0] px-3 text-sm font-medium text-[#087F98] hover:bg-[#EAF9FC]"
>
  Go to My Orders
</Link>
              </div>
            ) : checkingOrder ? (
              <p className="mt-6 text-sm text-slate-500">Checking this order...</p>
            ) : !targetOrder ? (
              <p className="mt-6 text-sm text-red-700">
                This order could not be found or does not belong to your account.
              </p>
            ) : existingReview ? (
              <div className="mt-6 rounded-xl border border-[#D9EDF1] bg-[#EAF8FA] p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-[#003640]">
                  <CheckCircle2 className="h-5 w-5 text-[#159BB5]" /> You already reviewed this order
                </p>
                <div className="mt-3 flex items-center gap-1 text-amber-500">
                  {Array.from({ length: existingReview.rating }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-2 text-sm leading-6 text-[#52747B]">{existingReview.comment}</p>
                <p className="mt-2 text-xs text-slate-400">{formatDate(existingReview.createdAt)}</p>
              </div>
            ) : targetOrder.status !== "delivered" ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm font-bold text-amber-900">This order is not ready for review</p>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  You can review it after it has been delivered. Current status:{" "}
                  <StatusBadge value={targetOrder.status} tone={orderStatusTone(targetOrder.status)} />
                </p>
              </div>
            ) : (
              <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                <div className="rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] p-4">
                  <p className="text-sm font-bold text-[#00252D]">{targetOrder.listingTitle}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Order #{targetOrder._id.slice(-8).toUpperCase()} · Delivered
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#163740]">Your rating</p>
                  <div onMouseLeave={() => setHovered(0)} className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-linear-to-r from-amber-50 to-pink-50 p-3">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <motion.button
                        key={value}
                        type="button"
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        aria-pressed={rating === value}
                        onClick={() => setRating(value)}
                        onMouseEnter={() => setHovered(value)}
                        whileHover={reduce ? undefined : { scale: 1.25, rotate: 14 }}
                        whileTap={reduce ? undefined : { scale: 0.8 }}
                        animate={reduce || value > rating ? { y: 0 } : { y: [0, -10, 0] }}
                        transition={{ delay: value * 0.05 }}
                        className="rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-[#45C7DF]"
                      >
                        <Star className={`h-8 w-8 ${value <= (hovered || rating) ? "fill-amber-400 text-amber-400" : "text-[#B8CDD3]"}`} />
                      </motion.button>
                    ))}
                    <span className="ml-2 text-sm font-bold text-[#24434C]">
                      {ratingWords[hovered || rating]}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="review-comment" className="text-sm font-semibold text-[#163740]">
                    Your comment
                  </label>
                  <Textarea
                    id="review-comment"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="How was the item and the seller's service?"
                    minLength={3}
                    maxLength={2000}
                    className="min-h-32 resize-none rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
                  />
                  <p className="text-xs text-slate-400">
                    {comment.trim().length} characters · minimum 3
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={submitting || rating === 0 || comment.trim().length < 3}
                  className="h-12 w-full rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-lg shadow-[#48CAE4]/40 hover:brightness-110 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {submitting ? "Submitting..." : "Submit Review"}
                  {!submitting && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>
            )}
        </motion.section>
      </div>
    </div>
  );
}