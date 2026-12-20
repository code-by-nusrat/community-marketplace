"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, type FormEvent, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, MessageSquareQuote, Star } from "lucide-react";

import { StatusBadge, orderStatusTone } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import {
  dashboardApi,
  formatDate,
  type Order,
  type Review,
} from "@/lib/dashboard-api";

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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            MY REVIEWS
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Your feedback<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Reviews help other buyers shop with confidence.
          </p>
        </div>
        <Button
          render={<Link href="/dashboard/user/orders" />}
          variant="outline"
          className="h-11 rounded-xl border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]"
        >
          Browse delivered orders <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="p-5 md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#00252D]">Reviews you have written</h2>
                <p className="mt-1 text-xs text-slate-500">{reviews.length} submitted</p>
              </div>
              <MessageSquareQuote className="h-6 w-6 text-[#9CC4CE]" />
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-12 text-center">
                <Star className="mx-auto h-8 w-8 text-[#9CC4CE]" />
                <p className="mt-3 text-sm font-medium text-[#24434C]">No reviews yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Mark a delivered order as received, then leave a review.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <li key={review._id} className="rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: review.rating }).map((_, index) => (
                          <Star key={index} className="h-4 w-4 fill-current" />
                        ))}
                        <span className="ml-1 text-xs font-bold text-[#24434C]">{review.rating}/5</span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {formatDate(review.createdAt)} · Order #{review.orderId.slice(-6).toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[#24434C]">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="p-5 md:p-6">
            <h2 className="text-lg font-bold text-[#00252D]">Write a review</h2>
            <p className="mt-1 text-xs text-slate-500">
              Only delivered orders can be reviewed, once per order.
            </p>

            {!orderId ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#9CC4CE]" />
                <p className="mt-3 text-sm font-medium text-[#24434C]">Select an order to review</p>
                <p className="mt-1 text-xs text-slate-500">
                  Choose “Review” on a delivered order in My Orders.
                </p>
                <Button
                  render={<Link href="/dashboard/user/orders" />}
                  variant="outline"
                  size="sm"
                  className="mt-5 border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]"
                >
                  Go to My Orders
                </Button>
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
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        onClick={() => setRating(value)}
                        className="rounded-lg p-1 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#45C7DF]"
                      >
                        <Star
                          className={`h-7 w-7 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-[#B8CDD3]"}`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-sm font-bold text-[#24434C]">
                      {rating ? `${rating}/5` : "Not rated"}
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
                  className="h-11 w-full rounded-xl bg-[#002F39] font-semibold text-white hover:bg-[#004653] disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                  {!submitting && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
