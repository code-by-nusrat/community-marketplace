"use client";

import { Suspense } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Armchair, Bike, BookOpen, Handshake, ShieldCheck, Shirt, Smartphone, Sparkles } from "lucide-react";

import { ListingsCatalog } from "@/components/marketplace/listings-catalog";

const FLOATERS = [
  { icon: Smartphone, color: "#3D879C", place: "top-6 right-10" },
  { icon: Armchair, color: "#7D72A6", place: "top-28 right-44" },
  { icon: Bike, color: "#BF825C", place: "bottom-8 right-16" },
  { icon: Shirt, color: "#AD6279", place: "bottom-10 right-64" },
  { icon: BookOpen, color: "#4C8673", place: "top-8 right-72" },
];

function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-12 w-full max-w-md animate-pulse rounded-2xl bg-linear-to-r from-[#D9F3F8] to-[#FFF1D6]" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-3xl border border-white bg-white/70 shadow-sm">
            <div className={`aspect-4/3 animate-pulse ${["bg-cyan-100", "bg-pink-100", "bg-amber-100"][i % 3]}`} />
            <div className="space-y-3 p-5">
              <div className="h-4 w-3/4 animate-pulse rounded-full bg-[#EDF4F6]" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-[#EDF4F6]" />
              <div className="h-6 w-1/3 animate-pulse rounded-full bg-[#D9F3F8]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ListingsPage() {
  const still = Boolean(useReducedMotion());

  return (
    <main className="relative min-h-screen overflow-hidden bg-linear-to-b from-[#E8F3F5] via-white to-[#F9F4EB]">
      {["-top-24 -left-24 bg-cyan-200/35", "top-40 -right-24 bg-rose-200/30", "-bottom-24 left-1/3 bg-amber-200/30"].map((blob, index) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute h-96 w-96 rounded-full blur-3xl ${blob}`}
          animate={still ? undefined : { x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.2, 0.9, 1] }}
          transition={{ duration: 11 + index * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <motion.div
          initial={still ? false : { opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-4xl rounded-tr-none bg-linear-to-br from-[#3D879C] via-[#7A76A3] to-[#AD6279] px-6 py-10 text-white shadow-2xl shadow-slate-500/15 sm:px-10 sm:py-14"
        >
          <span aria-hidden className="pointer-events-none absolute inset-3 rounded-3xl rounded-tr-none border-2 border-dashed border-white/30" />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-[#CFA968]/45 blur-3xl"
            animate={still ? undefined : { x: [0, 500, 0], y: [0, 120, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />

          {FLOATERS.map(({ icon: Icon, color, place }, index) => (
            <motion.span
              key={color}
              aria-hidden
              className={`pointer-events-none absolute hidden h-16 w-16 place-items-center rounded-2xl rounded-tr-none bg-white shadow-xl lg:grid ${place}`}
              style={{ color }}
              animate={still ? undefined : { y: [0, -20, 0], rotate: [-14, 14, -14] }}
              transition={{ duration: 2.8 + index * 0.4, delay: index * 0.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Icon className="h-8 w-8" />
            </motion.span>
          ))}

          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-[#AD6279]">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#AD6279]" />
              FRESH FROM YOUR COMMUNITY
            </span>

            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-6xl">
              Find your next{" "}
              <motion.span
                className="inline-block text-[#FDE68A]"
                animate={still ? undefined : { rotate: [-3, 3, -3], scale: [1, 1.06, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                great deal.
              </motion.span>
            </h1>

            <p className="mt-4 text-sm leading-7 text-white/90 sm:text-base">
              Browse pre-loved items from people near you. Search, filter and buy with confidence.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
              {[
                { icon: ShieldCheck, label: "Secure payments", color: "#3D879C" },
                { icon: Handshake, label: "Trusted sellers", color: "#BF825C" },
                { icon: Sparkles, label: "New items daily", color: "#4C8673" },
              ].map(({ icon: Icon, label, color }, index) => (
                <motion.span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-md"
                  style={{ color }}
                  animate={still ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 1.8, delay: index * 0.3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Icon className="h-4 w-4" /> {label}
                </motion.span>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Catalog */}
      <div className="relative">
        <Suspense fallback={<CatalogSkeleton />}>
          <ListingsCatalog />
        </Suspense>
      </div>
    </main>
  );
}