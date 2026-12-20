"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, Home, Search, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Bechedaw 404: the missing page is shown as a listing that has already
 * been sold. Needs: npm i framer-motion
 */
export default function NotFound() {
  const reduce = useReducedMotion();

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: 0.1 } },
  };
  const rise: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
  };

  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-[#F6FAFB] px-6 py-16">
      {/* drifting background shapes */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#45C7DF]/15 blur-3xl"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-20 -bottom-24 h-80 w-80 rounded-full bg-[#149BB5]/10 blur-3xl"
        animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative grid w-full max-w-5xl items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        {/* Left: message, staggered in */}
        <motion.div
          className="text-center lg:text-left"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.p
            variants={rise}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#149BB5]"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
            </span>
            ERROR 404 · LISTING NOT FOUND
          </motion.p>

          <motion.h1
            variants={rise}
            className="mt-4 text-4xl font-extrabold tracking-tight text-[#00252D] md:text-5xl"
          >
            Someone already bought this page<span className="text-[#45C7DF]">.</span>
          </motion.h1>

          <motion.p
            variants={rise}
            className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600 lg:mx-0"
          >
            The link you followed is gone, moved, or never existed. Good news: the marketplace
            is full of fresh listings from your community.
          </motion.p>

          <motion.div variants={rise} className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#002F39] px-5 text-sm font-semibold text-white transition hover:bg-[#004653]"
              >
                <Home className="h-4 w-4" /> Go home
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              <Button
                nativeButton={false}
                render={<Link href="/listings" />}
                variant="outline"
                className="h-11 rounded-xl border-[#B9E8F0] px-5 text-[#087F98] hover:bg-[#EAF9FC]"
              >
                <Search className="mr-2 h-4 w-4" /> Browse listings
              </Button>
            </motion.div>
          </motion.div>

          <motion.div
            variants={rise}
            className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm lg:justify-start"
          >
            <Link href="/categories" className="group inline-flex items-center gap-1 font-semibold text-[#087F98] hover:underline">
              Shop by category
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/contact" className="group inline-flex items-center gap-1 font-semibold text-[#087F98] hover:underline">
              Tell us about a broken link
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Right: the "sold" listing card hangs in, then floats */}
        <div className="relative mx-auto w-full max-w-sm">
          <motion.div
            style={{ transformOrigin: "50% 0%" }}
            initial={reduce ? false : { opacity: 0, y: -60, rotate: -10 }}
            animate={{ opacity: 1, y: 0, rotate: 2 }}
            transition={{ type: "spring", stiffness: 90, damping: 9, delay: 0.25 }}
            whileHover={{ rotate: 0, scale: 1.02 }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              className="rounded-3xl border border-[#D9EDF1] bg-white p-4 shadow-xl shadow-[#00252D]/10"
            >
              {/* image area with giant 404 */}
              <div className="relative grid h-52 place-items-center overflow-hidden rounded-2xl bg-linear-to-br from-[#002F39] via-[#004653] to-[#0A7F98]">
                {/* shine sweep */}
                {!reduce && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/10"
                    animate={{ x: ["0%", "600%"] }}
                    transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 3.5, ease: "easeInOut" }}
                  />
                )}

                <div className="flex items-center gap-2 text-7xl font-black text-white/95 select-none">
                  <motion.span
                    initial={reduce ? false : { opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7, duration: 0.5 }}
                  >
                    4
                  </motion.span>

                  {/* the zero: a price tag that swings on its string */}
                  <motion.span
                    style={{ transformOrigin: "50% 8%" }}
                    initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                    animate={
                      reduce
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 1, scale: 1, rotate: [0, 12, -9, 6, -3, 0] }
                    }
                    transition={{
                      opacity: { delay: 0.8, duration: 0.3 },
                      scale: { delay: 0.8, type: "spring", stiffness: 200, damping: 12 },
                      rotate: { delay: 1.1, duration: 1.8, ease: "easeOut", repeat: Infinity, repeatDelay: 4 },
                    }}
                    className="relative grid h-20 w-20 place-items-center rounded-full bg-[#45C7DF] text-[#002F39]"
                  >
                    <span className="absolute top-2 h-3 w-3 rounded-full bg-[#004653]" />
                    <Tag className="mt-3 h-9 w-9" strokeWidth={2.5} />
                  </motion.span>

                  <motion.span
                    initial={reduce ? false : { opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.9, duration: 0.5 }}
                  >
                    4
                  </motion.span>
                </div>

                {/* SOLD stamp slams down */}
                <motion.span
                  initial={reduce ? false : { opacity: 0, scale: 2.6, rotate: -30 }}
                  animate={{ opacity: 1, scale: 1, rotate: -12 }}
                  transition={{ delay: 1.5, type: "spring", stiffness: 350, damping: 16 }}
                  className="absolute right-3 bottom-4 rounded-md border-2 border-white/90 px-3 py-1 text-lg font-black tracking-[0.2em] text-white/95"
                >
                  SOLD
                </motion.span>
              </div>

              {/* listing details */}
              <div className="space-y-3 px-1 pt-4 pb-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#00252D]">The page you were looking for</p>
                    <p className="mt-0.5 text-xs text-slate-500">Listing #404 · Location unknown</p>
                  </div>
                  <motion.span
                    animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600"
                  >
                    Unavailable
                  </motion.span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-extrabold text-slate-300 line-through">৳ 404</span>
                  <span className="text-sm font-semibold text-[#149BB5]">Priceless, but gone</span>
                </div>

                <div className="h-px bg-[#E6F0F3]" />
                <p className="text-xs leading-5 text-slate-500">
                  Seller note: “Sold to the fastest buyer. Check the address, or try our latest listings.”
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* corner tag pops in */}
          <motion.span
            aria-hidden
            initial={reduce ? false : { opacity: 0, scale: 0, rotate: -40 }}
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            transition={{ delay: 1.9, type: "spring", stiffness: 260, damping: 12 }}
            className="absolute -top-3 -left-2 rounded-lg bg-[#45C7DF] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#002F39] shadow-md"
          >
            BECHA DAO!
          </motion.span>
        </div>
      </div>
    </main>
  );
}