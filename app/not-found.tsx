"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Home, Search } from "lucide-react";

const DIGITS = [
  { value: "4", from: "#0096C7", to: "#22D3EE" },
  { value: "0", from: "#DB2777", to: "#A855F7" },
  { value: "4", from: "#F97316", to: "#FBBF24" },
];

const CONFETTI = ["#0096C7", "#8B5CF6", "#F97316", "#059669", "#DB2777", "#2563EB"];

/**
 * Bechedaw 404: three swinging price tags, a magnifying glass searching
 * for the lost page.
 */
export default function NotFound() {
  const still = Boolean(useReducedMotion());

  return (
    <main className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden bg-linear-to-br from-[#FFF2DC] via-white to-[#DDF6FB] px-5 py-12 text-center">
      {["-top-24 -left-24 bg-cyan-300/45", "-right-24 top-1/4 bg-pink-300/45", "bottom-0 left-1/4 bg-amber-300/45"].map((blob, index) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute h-80 w-80 rounded-full blur-3xl ${blob}`}
          animate={still ? undefined : { x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.25, 0.9, 1] }}
          transition={{ duration: 10 + index * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* confetti */}
      {Array.from({ length: 18 }).map((_, index) => (
        <motion.span
          key={index}
          aria-hidden
          className="pointer-events-none absolute h-3 w-2 rounded-sm"
          style={{ left: `${(index * 53) % 100}%`, top: `${(index * 37) % 80}%`, backgroundColor: CONFETTI[index % CONFETTI.length] }}
          animate={still ? undefined : { y: [0, 40, 0], rotate: [0, 180, 360], opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 3 + (index % 4), delay: index * 0.15, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* 404 as hanging price tags */}
      <div className="relative">
        <span aria-hidden className="absolute -inset-x-6 top-0 border-t-2 border-[#0A7F98]/50" />
        <div aria-label="404" role="img" className="flex gap-3 sm:gap-6">
          {DIGITS.map(({ value, from, to }, index) => (
            <motion.div
              key={index}
              aria-hidden
              className="flex origin-top flex-col items-center"
              initial={still ? false : { opacity: 0, y: -80 }}
              animate={still ? { opacity: 1 } : { opacity: 1, y: 0, rotate: [-8, 8, -8] }}
              transition={{
                y: { type: "spring", stiffness: 120, damping: 9, delay: index * 0.2 },
                rotate: { duration: 2.6 + index * 0.5, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.3, delay: index * 0.2 },
              }}
            >
              <span className="h-10 w-0.5 bg-[#0A7F98]/60" />
              <span
                className="relative grid h-32 w-24 place-items-center rounded-3xl rounded-t-[3rem] text-7xl font-black text-white shadow-2xl sm:h-44 sm:w-32 sm:text-8xl"
                style={{ background: `linear-gradient(150deg, ${from}, ${to})` }}
              >
                <span className="absolute top-3 h-4 w-4 rounded-full bg-white" />
                {value}
              </span>
            </motion.div>
          ))}
        </div>

        {/* magnifying glass looking for the page */}
        <motion.span
          aria-hidden
          className="absolute top-20 left-0 grid h-20 w-20 place-items-center rounded-full border-[6px] border-[#00252D] bg-white/30 backdrop-blur-[2px] after:absolute after:-right-5 after:-bottom-4 after:h-3 after:w-9 after:rotate-45 after:rounded-full after:bg-[#00252D]"
          animate={still ? undefined : { x: [0, 110, 220, 110, 0], y: [0, 40, -10, 50, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        initial={still ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="relative mt-10 max-w-xl"
      >
        <h1 className="text-3xl font-black tracking-tight text-[#00252D] sm:text-5xl">
          Oops, this item{" "}
          <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">
            walked away
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
          The link you followed is gone, moved, or never existed. Good news: the marketplace is
          full of fresh listings from your community.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-12 items-center gap-2 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-7 text-sm font-bold text-white shadow-lg shadow-cyan-500/40 transition hover:-translate-y-1">
            <Home className="h-4 w-4" aria-hidden /> Go home
          </Link>
          <Link href="/listings" className="inline-flex h-12 items-center gap-2 rounded-full bg-linear-to-r from-[#DB2777] to-[#A855F7] px-7 text-sm font-bold text-white shadow-lg shadow-pink-500/40 transition hover:-translate-y-1">
            <Search className="h-4 w-4" aria-hidden /> Browse listings
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {[
            { href: "/categories", label: "Shop by category" },
            { href: "/contact", label: "Tell us about a broken link" },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="group inline-flex items-center gap-1 font-bold text-[#087F98] hover:underline">
              {link.label}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1.5" aria-hidden />
            </Link>
          ))}
        </div>
      </motion.div>

    </main>
  );
}