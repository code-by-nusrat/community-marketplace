"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MapPin, Sparkles, Tag } from "lucide-react";

import { formatMoney, publicApi, type Listing } from "@/lib/dashboard-api";

const TONES = [
  { main: "#3D879C", second: "#6BAFBD" },
  { main: "#AD6279", second: "#8B7BAE" },
  { main: "#BF825C", second: "#CFA968" },
  { main: "#4C8673", second: "#76AD9C" },
  { main: "#6F659C", second: "#83A0C0" },
  { main: "#A8616C", second: "#C99672" },
];

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80";

export function FeaturedListings() {
  const [items, setItems] = useState<Listing[]>([]);
  const still = Boolean(useReducedMotion());

  useEffect(() => {
    let cancelled = false;
    publicApi
      .listings({ limit: "6", sort: "newest" })
      .then((data) => {
        if (!cancelled) setItems(data.data.slice(0, 6));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#F9F4EB] via-white to-[#E8F3F5] px-6 py-24 md:px-8">
      {["-left-24 top-10 bg-cyan-200/35", "-right-24 top-1/3 bg-rose-200/30", "bottom-0 left-1/3 bg-amber-200/30"].map((blob, index) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute h-80 w-80 rounded-full blur-3xl ${blob}`}
          animate={still ? undefined : { x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.25, 0.9, 1] }}
          transition={{ duration: 10 + index * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={still ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold tracking-[0.18em] text-[#087F98] uppercase shadow-sm">
              <motion.span
                aria-hidden
                animate={still ? undefined : { rotate: [-25, 25, -25] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              >
                <Tag className="h-4 w-4 text-[#BF825C]" />
              </motion.span>
              Featured &amp; fresh finds
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Latest{" "}
              <motion.span
                className="bg-linear-to-r from-[#3D879C] via-[#AD6279] to-[#3D879C] bg-size-[200%_auto] bg-clip-text text-transparent"
                animate={still ? undefined : { backgroundPosition: ["0% 50%", "200% 50%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                listings
              </motion.span>
            </h2>
            <p className="mt-3 text-lg text-slate-600">
              Promoted listings appear first, followed by real products from approved community sellers.
            </p>
          </div>
          <Link href="/listings" className="group inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#3D879C] to-[#6BAFBD] px-6 py-3 font-bold text-white shadow-lg shadow-slate-500/15 transition hover:-translate-y-1">
            Browse all <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" />
          </Link>
        </motion.div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item, index) => {
            const tone = TONES[index % TONES.length]!;
            const gradient = `linear-gradient(135deg, ${tone.main}, ${tone.second})`;
            return (
              <motion.article
                key={item._id}
                initial={still ? false : { opacity: 0, y: 60, rotate: index % 2 ? 4 : -4 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={still ? undefined : { y: -10, rotate: index % 2 ? 1.2 : -1.2 }}
                transition={{ type: "spring", stiffness: 130, damping: 14, delay: still ? 0 : (index % 3) * 0.12 }}
                className="group flex min-w-0 flex-col rounded-4xl rounded-tr-none p-1 shadow-xl transition-shadow hover:shadow-2xl"
                style={{ background: gradient }}
              >
                <div className="flex flex-1 flex-col overflow-hidden rounded-[1.75rem] rounded-tr-none bg-white">
                  <div className="relative aspect-4/3 overflow-hidden bg-[#EEF6F8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.images[0] || FALLBACK_IMAGE} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-110 group-hover:rotate-1" />
                    <motion.span
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 w-14 -skew-x-12 bg-white/35 blur-sm"
                      animate={still ? undefined : { left: ["-30%", "130%"] }}
                      transition={{ duration: 1.5, delay: index * 0.4, repeat: Infinity, repeatDelay: 3 }}
                    />
                    {item.isFeatured && (
                      <motion.span
                        className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-linear-to-r from-[#C29455] to-[#CFA968] px-3 py-1 text-xs font-bold text-white shadow-lg"
                        animate={still ? undefined : { y: [0, -5, 0], scale: [1, 1.08, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Sparkles className="size-3" /> Featured
                      </motion.span>
                    )}
                    <motion.span
                      className="absolute right-3 bottom-3 inline-flex origin-left items-center gap-2 rounded-xl rounded-tr-none py-1.5 pr-3 pl-6 text-lg font-black text-white shadow-lg"
                      style={{ background: gradient }}
                      animate={still ? undefined : { rotate: [-5, 4, -5] }}
                      transition={{ duration: 2.6, delay: index * 0.2, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <span aria-hidden className="absolute left-2 h-2.5 w-2.5 rounded-full bg-white" />
                      {formatMoney(item.price)}
                    </motion.span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold tracking-wide uppercase" style={{ color: tone.main }}>
                        {item.categoryName || "Listing"}
                      </p>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 capitalize">
                        {item.condition}
                      </span>
                    </div>
                    <h3 className="mt-2 truncate text-lg font-black text-[#00252D]">{item.title}</h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-500">{item.description}</p>
                    <p className="mt-3 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" style={{ color: tone.main }} />
                      {item.location}
                    </p>
                    <Link
                      href={`/listings/${item._id}`}
                      className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold text-white shadow-md transition hover:brightness-110"
                      style={{ background: gradient }}
                    >
                      View Details <ArrowRight className="size-4 transition-transform group-hover:translate-x-1.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}