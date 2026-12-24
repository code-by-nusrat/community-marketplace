"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Quote, Search, Sparkles, Star, Trash2, Loader2, type LucideIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { adminApi, formatDate, type Review } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

function pillClass(selected: boolean) {
  return `inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold transition hover:-translate-y-0.5 ${
    selected
      ? "border-transparent bg-linear-to-r from-[#0096C7] to-[#48CAE4] text-white shadow-md shadow-[#48CAE4]/40"
      : "border-[#D7EEF4] bg-white text-slate-600 hover:border-[#48CAE4] hover:text-[#087F98]"
  }`;
}

const FLOAT_SPOTS = [
  { place: "top-5 right-[8%]", color: "bg-[#0096C7]" },
  { place: "bottom-6 right-[22%]", color: "bg-violet-500" },
  { place: "top-1/2 right-[3%]", color: "bg-amber-500" },
];

/* Light page header: drifting blobs, floating price-tag icons, gradient title. */
function AdminHero({
  eyebrow,
  title,
  accent,
  text,
  icons,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  text: string;
  icons: LucideIcon[];
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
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

      {icons.slice(0, 3).map((Icon, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute hidden size-12 place-items-center rounded-2xl rounded-tr-none text-white shadow-lg md:grid ${FLOAT_SPOTS[i].place} ${FLOAT_SPOTS[i].color}`}
          animate={reduce ? undefined : { y: [0, -12, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon className="size-5" />
        </motion.span>
      ))}

      <motion.div
        className="relative md:pr-56"
        initial={reduce ? false : { opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
          {title}{" "}
          <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">{accent}</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate-600">{text}</p>
      </motion.div>
      {children ? <div className="relative mt-6">{children}</div> : null}
    </section>
  );
}

const CONFIRM_TONES = {
  danger: { header: "from-red-500 to-rose-400", button: "bg-red-600 hover:bg-red-700" },
  good: { header: "from-emerald-500 to-teal-400", button: "bg-emerald-600 hover:bg-emerald-700" },
  info: { header: "from-[#0096C7] to-[#48CAE4]", button: "bg-[#0096C7] hover:bg-[#087F98]" },
  warn: { header: "from-amber-500 to-orange-400", button: "bg-amber-600 hover:bg-amber-700" },
};

/* The designed "are you sure?" card with a spinner while it works. */
function ConfirmCard({
  open,
  title,
  message,
  action,
  icon: Icon,
  tone,
  busy,
  name,
  detail,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  action: string;
  icon: LucideIcon;
  tone: keyof typeof CONFIRM_TONES;
  busy: boolean;
  name?: string;
  detail?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const style = CONFIRM_TONES[tone];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-[#00252D]/40 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!busy) onCancel();
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            className="w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={`relative h-24 overflow-hidden bg-linear-to-br ${style.header}`}>
              <div aria-hidden className="absolute -top-10 -right-8 size-32 rounded-full bg-white/20" />
              <div aria-hidden className="absolute -bottom-12 -left-6 size-28 rounded-full bg-white/15" />
            </div>
            <div className="px-6 pb-6">
              <span className={`relative -mt-9 mx-auto grid size-18 place-items-center rounded-2xl rounded-tr-none border-4 border-white bg-linear-to-br text-white shadow-lg ${style.header}`}>
                <Icon className="size-8" aria-hidden />
              </span>
              <h2 id="confirm-title" className="mt-4 text-xl font-extrabold text-[#00252D]">{title}</h2>
              <p id="confirm-message" className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
              {name ? (
                <div className="mt-4 rounded-2xl bg-[#F4FAFB] px-4 py-3 ring-1 ring-[#E0E9EC]">
                  <p className="truncate text-sm font-bold text-[#00252D]">{name}</p>
                  {detail ? <p className="truncate text-xs text-slate-500">{detail}</p> : null}
                </div>
              ) : null}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button autoFocus variant="outline" disabled={busy} className="h-11 rounded-xl border-[#D7E6EB]" onClick={onCancel}>
                  Cancel
                </Button>
                <Button className={`h-11 rounded-xl font-bold text-white ${style.button}`} disabled={busy} aria-busy={busy} onClick={onConfirm}>
                  {busy ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                      Please wait…
                    </>
                  ) : (
                    action
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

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

  const [target, setTarget] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);

  const del = async (review: Review) => {
    setBusy(true);
    try {
      await adminApi.deleteReview(review._id);
      toast.success("Review removed.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove review.");
    } finally {
      setBusy(false);
      setTarget(null);
    }
  };

  const total = items.length;
  const average = total ? items.reduce((sum, review) => sum + review.rating, 0) / total : 0;
  const distribution = [5, 4, 3, 2, 1].map((value) => ({ value, count: items.filter((review) => review.rating === value).length }));

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <AdminHero eyebrow="ADMIN · COMMUNITY VOICE" title="Community" accent="reviews" text="Monitor community feedback and remove abusive or fraudulent reviews." icons={[Star, MessageCircle, Sparkles]} />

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
                className={pillClass(selected)}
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
                      onClick={() => setTarget(review)}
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

      <ConfirmCard
        open={Boolean(target)}
        title="Remove this review?"
        message="It will be deleted and cannot be restored."
        action="Remove"
        icon={Trash2}
        tone="danger"
        busy={busy}
        name={target?.reviewerName || "Reviewer"}
        detail={target?.listingTitle}
        onConfirm={() => target && void del(target)}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}