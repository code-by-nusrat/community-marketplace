
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Quote, Sparkles, Star, Store } from "lucide-react";

import { publicApi, type Testimonial } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

type Review = Testimonial & {
  sellerId?: string;
  sellerName?: string;
};

const PAGE_SIZE = 6;
const LOOP_MIN = 6;

const TONES = [
  { card: "from-[#DDF6FB] to-white border-[#B9E8F0]", badge: "bg-[#0096C7]" },
  { card: "from-violet-100 to-white border-violet-200", badge: "bg-violet-500" },
  { card: "from-amber-100 to-white border-amber-200", badge: "bg-amber-500" },
  { card: "from-pink-100 to-white border-pink-200", badge: "bg-pink-500" },
];

const sellerKey = (r: Review) => r.sellerId ?? r.sellerName ?? "";

function Stars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span
      className="flex gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "size-4",
            i < Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-slate-300",
            className,
          )}
        />
      ))}
    </span>
  );
}

function ReviewCard({
  review,
  tone,
  className,
}: {
  review: Review;
  tone: number;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const { card, badge } = TONES[tone % TONES.length];
  const name = review.reviewerName || "Bechedaw member";

  return (
    <article
      className={cn(
        "relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl rounded-tr-none border bg-linear-to-br p-6 shadow-sm",
        card,
        className,
      )}
    >
      <Quote
        aria-hidden
        className="absolute -top-2 right-3 size-20 text-[#00252D]/5"
      />

      <Stars rating={review.rating} />

      <p className="line-clamp-4 flex-1 text-[15px] leading-6 wrap-anywhere text-[#24434C]">
        {review.comment}
      </p>

      {review.sellerName && (
        <p className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#087F98] shadow-sm">
          <Store aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{review.sellerName}</span>
        </p>
      )}

      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl rounded-tr-none font-black text-white",
            badge,
          )}
        >
          {review.reviewerImage && !broken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={review.reviewerImage}
              alt=""
              onError={() => setBroken(true)}
              className="size-full object-cover"
            />
          ) : (
            name.charAt(0).toUpperCase()
          )}
        </span>

        <span className="min-w-0">
          <span className="block truncate font-bold text-[#00252D]">
            {name}
          </span>

          {review.listingTitle && (
            <span className="block truncate text-xs text-slate-500">
              About {review.listingTitle}
            </span>
          )}
        </span>
      </div>
    </article>
  );
}

function Marquee({ items }: { items: Review[] }) {
  const loop = items.length >= LOOP_MIN;
  const seconds = loop ? items.length * 6 : 16 + items.length * 4;

  return (
    <div className="bd-marquee overflow-hidden py-2">
      <div
        className={cn("flex w-max", loop ? "bd-loop" : "bd-pass")}
        style={{
          animationDuration: `${seconds}s`,
          animationDelay: loop ? "0s" : `-${seconds * 0.4}s`,
        }}
      >
        {(loop ? [0, 1] : [0]).map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 || undefined}
            className="flex shrink-0 gap-5 pr-5"
          >
            {items.map((review, i) => (
              <li
                key={`${copy}-${review._id}`}
                className="w-72 shrink-0 md:w-80"
              >
                <ReviewCard review={review} tone={i} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function Testimonials() {
  const reduce = useReducedMotion();

  const [items, setItems] = useState<Review[] | null>(null);
  const [seller, setSeller] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showAll, setShowAll] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchTestimonials = async () => {
      try {
        const data = await publicApi.testimonials();

        if (!cancelled) {
          setItems((data.testimonials ?? []) as Review[]);
          setLoadError(false);
        }
      } catch (error) {
        console.error("Failed to load testimonials:", error);

        if (!cancelled) {
          setLoadError(true);
          setItems((previous) => previous ?? []);
        }
      }
    };

    fetchTestimonials();

    const interval = window.setInterval(fetchTestimonials, 30_000);

    const handleFocus = () => {
      fetchTestimonials();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const all = items ?? [];

  const average = all.length
    ? all.reduce((sum, r) => sum + r.rating, 0) / all.length
    : 0;

  const sellers = new Map<
    string,
    { name: string; count: number; total: number }
  >();

  for (const r of all) {
    if (!r.sellerName) continue;

    const entry = sellers.get(sellerKey(r)) ?? {
      name: r.sellerName,
      count: 0,
      total: 0,
    };

    entry.count += 1;
    entry.total += r.rating;

    sellers.set(sellerKey(r), entry);
  }

  const filtered =
    seller === "all"
      ? all
      : all.filter((r) => sellerKey(r) === seller);

  const canScroll = !reduce;
  const scrolling = canScroll && seller === "all" && !showAll;

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-linear-to-br from-[#E0F7FC] via-white to-[#FFF1DC] py-24"
    >
      <style>{`
        @keyframes bd-loop {
          to {
            transform: translateX(-50%);
          }
        }

        @keyframes bd-pass {
          from {
            transform: translateX(100vw);
          }
          to {
            transform: translateX(-100%);
          }
        }

        .bd-loop {
          animation: bd-loop linear infinite;
        }

        .bd-pass {
          animation: bd-pass linear infinite;
        }

        .bd-marquee:hover > div {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .bd-loop,
          .bd-pass {
            animation: none;
          }
        }
      `}</style>

      {[
        "-top-24 -left-16 size-72 bg-[#48CAE4]/30",
        "top-1/3 -right-20 size-80 bg-pink-300/25",
        "-bottom-24 left-1/3 size-72 bg-amber-300/30",
      ].map((blob, i) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 34, -22, 0],
                  y: [0, -24, 18, 0],
                }
          }
          transition={{
            duration: 13 + i * 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="relative">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="px-6 text-center md:px-8"
        >
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
            <Sparkles
              aria-hidden
              className="size-3.5 text-amber-500"
            />
            COMMUNITY
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight text-[#00252D] md:text-5xl">
            What our{" "}
            <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">
              community
            </span>{" "}
            says
          </h2>

          {all.length > 0 && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm">
              <Stars rating={average} />
              <span className="font-black text-[#00252D]">
                {average.toFixed(1)}
              </span>
              from {all.length}{" "}
              {all.length === 1 ? "review" : "reviews"}
            </p>
          )}
        </motion.div>

        {items === null ? (
          <ul
            aria-hidden
            className="mx-auto mt-12 grid max-w-[75rem] gap-5 px-6 md:grid-cols-3"
          >
            {[0, 1, 2].map((n) => (
              <li
                key={n}
                className="h-56 animate-pulse rounded-3xl bg-white/80"
              />
            ))}
          </ul>
        ) : (
          <div className="mt-10">
            {all.length === 0 ? (
              <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-[#B9E8F0] bg-white/80 p-10 text-center shadow-sm">
                <Star className="mx-auto size-10 text-amber-400" />

                <h3 className="mt-4 text-xl font-bold text-[#00252D]">
                  {loadError ? "Reviews temporarily unavailable" : "No reviews yet"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {loadError
                    ? "We're having trouble loading customer reviews. Please try again later."
                    : "Customer reviews will appear here after they share their experience."}
                </p>
              </div>
            ) : (
              <>
                <div className="mx-auto max-w-[75rem] px-6 md:px-8">
                  {sellers.size > 0 && (
                    <div
                      role="group"
                      aria-label="Filter reviews by seller"
                      className="mt-5 flex flex-wrap justify-center gap-2"
                    >
                      {[
                        [
                          "all",
                          {
                            name: "All sellers",
                            count: all.length,
                            total: average * all.length,
                          },
                        ] as const,
                        ...sellers,
                      ].map(([key, info]) => (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={seller === key}
                          onClick={() => {
                            setSeller(key);
                            setVisible(PAGE_SIZE);
                          }}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5",
                            seller === key
                              ? "border-transparent bg-linear-to-r from-[#0096C7] to-[#48CAE4] text-white shadow-md"
                              : "border-[#D7EEF4] bg-white text-[#24434C]",
                          )}
                        >
                          {info.name}
                          <span className="text-xs opacity-80">
                            ★ {(info.total / info.count).toFixed(1)} ·{" "}
                            {info.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {scrolling ? (
                  <div className="mt-8">
                    <Marquee items={all} />
                  </div>
                ) : (
                  <div className="mx-auto max-w-[75rem] px-6 md:px-8">
                    <motion.ul
                      layout={!reduce}
                      className="mt-8 flex flex-wrap justify-center gap-5"
                    >
                      <AnimatePresence mode="popLayout">
                        {filtered.slice(0, visible).map((review, i) => (
                          <motion.li
                            key={review._id}
                            className="w-full max-w-sm"
                            layout={!reduce}
                            initial={
                              reduce
                                ? false
                                : { opacity: 0, y: 30, scale: 0.95 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            whileHover={
                              reduce
                                ? undefined
                                : {
                                    y: -6,
                                    rotate: i % 2 ? 0.8 : -0.8,
                                  }
                            }
                            transition={{
                              type: "spring",
                              stiffness: 220,
                              damping: 20,
                              delay: reduce ? 0 : (i % PAGE_SIZE) * 0.06,
                            }}
                          >
                            <ReviewCard review={review} tone={i} />
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </motion.ul>

                    {visible < filtered.length && (
                      <div className="mt-8 text-center">
                        <button
                          type="button"
                          onClick={() => setVisible((n) => n + PAGE_SIZE)}
                          className="rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#48CAE4]/40 transition hover:brightness-110"
                        >
                          Show more reviews
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {canScroll && seller === "all" && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setShowAll((open) => !open)}
                      className="rounded-full border border-[#B9E8F0] bg-white px-6 py-2.5 text-sm font-bold text-[#087F98] shadow-sm transition hover:-translate-y-0.5"
                    >
                      {showAll ? "Back to scrolling" : "View all reviews"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default Testimonials;
