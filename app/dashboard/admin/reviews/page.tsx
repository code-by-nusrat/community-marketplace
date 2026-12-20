"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Quote, Search, Star, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { adminApi, formatDate, type Review } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const RATING_THEME: Record<number, { bubble: string; bar: string; star: string; text: string }> = {
  5: { bubble: "from-emerald-50 to-white border-emerald-200", bar: "bg-emerald-500", star: "fill-emerald-500 text-emerald-500", text: "text-emerald-600" },
  4: { bubble: "from-lime-50 to-white border-lime-200", bar: "bg-lime-500", star: "fill-lime-500 text-lime-500", text: "text-lime-600" },
  3: { bubble: "from-amber-50 to-white border-amber-200", bar: "bg-amber-400", star: "fill-amber-400 text-amber-400", text: "text-amber-600" },
  2: { bubble: "from-orange-50 to-white border-orange-200", bar: "bg-orange-500", star: "fill-orange-500 text-orange-500", text: "text-orange-600" },
  1: { bubble: "from-red-50 to-white border-red-200", bar: "bg-red-500", star: "fill-red-500 text-red-500", text: "text-red-600" },
};
const FALLBACK_THEME = RATING_THEME[3];

const AVATAR_GRADIENTS = [
  "from-[#0E7C99] to-[#45C7DF]",
  "from-rose-500 to-orange-400",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-600 to-teal-400",
  "from-indigo-600 to-sky-500",
];

function avatarGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function initialsOf(name: string) {
  const parts = (name || "?").trim().split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : (parts[0] ?? "?").slice(0, 2)).toUpperCase();
}

export default function AdminReviewsPage() {
  const reduce = useReducedMotion();
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("");

  const load = () =>
    new Promise<void>((resolve) => {
      queueMicrotask(async () => {
        setLoading(true);
        try {
          const data = await adminApi.reviews();
          setItems(data.reviews);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Failed to load reviews.");
        } finally {
          setLoading(false);
          resolve();
        }
      });
    });

  useEffect(() => {
    void load();
  }, []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((review) => {
      if (rating && review.rating !== Number(rating)) return false;
      if (!term) return true;
      return [review.reviewerName, review.listingTitle, review.comment, review.reviewerId]
        .some((value) => value?.toLowerCase().includes(term));
    });
  }, [items, search, rating]);

  const del = async (review: Review) => {
    if (!confirm("Remove this review?")) return;
    try {
      await adminApi.deleteReview(review._id);
      toast.success("Review removed.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove review.");
    }
  };

  const total = items.length;
  const average = total ? items.reduce((sum, review) => sum + review.rating, 0) / total : 0;
  const distribution = [5, 4, 3, 2, 1].map((value) => ({ value, count: items.filter((review) => review.rating === value).length }));

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
          </span>
          ADMIN · COMMUNITY VOICE
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Reviews<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Monitor community feedback and remove abusive or fraudulent reviews.</p>
      </motion.div>

      {/* rating summary */}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        className="grid gap-8 rounded-3xl bg-linear-to-br from-[#FFF8E6] via-white to-[#EAF9FC] p-6 ring-1 ring-[#E6EEF1] md:grid-cols-[220px_1fr] md:p-8"
      >
        <div className="text-center md:text-left">
          <p className="bg-linear-to-r from-amber-500 to-rose-500 bg-clip-text text-6xl font-black tabular-nums text-transparent">
            {loading ? "…" : average.toFixed(1)}
          </p>
          <div className="mt-1 flex justify-center gap-1 md:justify-start" aria-label={`Average rating ${average.toFixed(1)} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.span
                key={n}
                initial={reduce ? false : { scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3 + n * 0.08, type: "spring", stiffness: 300, damping: 14 }}
              >
                <Star className={`h-5 w-5 ${n <= Math.round(average) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
              </motion.span>
            ))}
          </div>
          <p className="mt-2 text-xs font-bold tracking-[0.18em] text-slate-500">{total} REVIEW{total === 1 ? "" : "S"}</p>
        </div>
        <ul className="space-y-2.5">
          {distribution.map((row, i) => (
            <li key={row.value} className="flex items-center gap-3 text-sm">
              <span className="flex w-10 items-center gap-1 font-bold text-[#24434C]">
                {row.value}<Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-white ring-1 ring-[#E6EEF1]">
                <motion.div
                  className={`h-full rounded-full ${RATING_THEME[row.value].bar}`}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${total ? (row.count / total) * 100 : 0}%` }}
                  transition={{ duration: 0.8, delay: 0.2 + i * 0.08, ease: "easeOut" }}
                />
              </div>
              <span className="w-8 text-right font-semibold text-slate-500 tabular-nums">{row.count}</span>
            </li>
          ))}
        </ul>
      </motion.section>

      {/* filters */}
      <div className="space-y-4">
        <label className="relative block">
          <span className="sr-only">Search reviewer, listing, or comment</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reviewer, listing, or comment…"
            className="h-11 rounded-xl border-[#D7E6EB] bg-white pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by rating">
          {[{ value: "", label: "All ratings" }, ...[5, 4, 3, 2, 1].map((v) => ({ value: String(v), label: `${v} ★` }))].map((option) => {
            const selected = rating === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => setRating(option.value)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  selected ? "border-[#002F39] bg-[#002F39] text-white shadow-sm" : "border-[#D7E6EB] bg-white text-slate-600 hover:border-[#45C7DF] hover:text-[#087F98]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* quote wall */}
      {loading ? (
        <div className="columns-1 gap-4 md:columns-2 xl:columns-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="mb-4 h-36 animate-pulse break-inside-avoid rounded-3xl bg-[#EEF4F6]" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-16 text-center">
          <Quote className="mx-auto h-8 w-8 text-[#9CC4CE]" />
          <p className="mt-3 text-sm font-semibold text-[#24434C]">No reviews match these filters</p>
        </div>
      ) : (
        <div className="columns-1 gap-4 md:columns-2 xl:columns-3">
          <AnimatePresence mode="popLayout">
            {visible.map((review, index) => {
              const theme = RATING_THEME[review.rating] ?? FALLBACK_THEME;
              const reviewer = review.reviewerName || review.reviewerId;
              return (
                <motion.article
                  key={review._id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
                  transition={{ duration: 0.4, delay: Math.min(index, 9) * 0.05, ease: "easeOut" }}
                  whileHover={reduce ? undefined : { y: -4, rotate: index % 2 ? 0.6 : -0.6 }}
                  className={`group relative mb-4 break-inside-avoid overflow-hidden rounded-3xl rounded-bl-md border bg-linear-to-br p-5 shadow-sm transition-shadow hover:shadow-lg ${theme.bubble}`}
                >
                  <Quote aria-hidden className={`absolute -top-1 -right-1 h-16 w-16 opacity-10 ${theme.text}`} />
                  <div className="relative flex items-center justify-between gap-3">
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className={`h-4 w-4 ${n <= review.rating ? theme.star : "text-slate-300"}`} />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-400">{formatDate(review.createdAt)}</span>
                  </div>
                  <p className="relative mt-3 text-sm leading-6 text-[#24434C]">“{review.comment}”</p>
                  <p className="relative mt-3 truncate text-xs font-bold text-[#087F98]">on {review.listingTitle || review.listingId}</p>

                  <div className="relative mt-4 flex items-center justify-between gap-3 border-t border-black/5 pt-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br ${avatarGradient(review.reviewerId || reviewer)} text-[11px] font-black text-white`} aria-hidden>
                        {initialsOf(reviewer)}
                      </span>
                      <span className="truncate text-xs font-semibold text-slate-600">{reviewer}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void del(review)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />Delete
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}