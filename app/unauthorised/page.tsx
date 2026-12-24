"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Home, KeyRound, Lock, LogIn, ShieldAlert, Star } from "lucide-react";

const FLOATERS = [
  { icon: Lock, color: "#DB2777", left: "8%", top: "20%" },
  { icon: KeyRound, color: "#F97316", left: "86%", top: "18%" },
  { icon: ShieldAlert, color: "#8B5CF6", left: "10%", top: "72%" },
  { icon: Star, color: "#059669", left: "88%", top: "70%" },
];

export default function UnauthorizedPage() {
  const still = Boolean(useReducedMotion());

  return (
    <main className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden bg-linear-to-br from-[#DDF6FB] via-[#F6EEFF] to-[#FFF2DC] px-5 py-12">
      {["-top-24 -left-24 bg-cyan-300/50", "-right-24 -bottom-24 bg-pink-300/50", "top-1/3 left-1/2 bg-amber-300/40"].map((blob, index) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute h-80 w-80 rounded-full blur-3xl ${blob}`}
          animate={still ? undefined : { x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.25, 0.9, 1] }}
          transition={{ duration: 10 + index * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {FLOATERS.map(({ icon: Icon, color, left, top }, index) => (
        <motion.span
          key={color}
          aria-hidden
          className="pointer-events-none absolute hidden h-14 w-14 place-items-center rounded-2xl rounded-tr-none text-white shadow-lg md:grid"
          style={{ left, top, backgroundColor: color }}
          animate={still ? undefined : { y: [0, -24, 0], rotate: [-16, 16, -16] }}
          transition={{ duration: 3 + index * 0.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon className="h-6 w-6" />
        </motion.span>
      ))}

      <div className="relative w-full max-w-lg">
        {/* sign swinging from a nail */}
        <span aria-hidden className="mx-auto block h-4 w-4 rounded-full bg-[#00252D]" />
        <motion.div
          className="origin-top"
          initial={still ? false : { rotate: -18, y: -40, opacity: 0 }}
          animate={still ? { opacity: 1 } : { rotate: [-5, 5, -5], y: 0, opacity: 1 }}
          transition={{ rotate: { duration: 3.2, repeat: Infinity, ease: "easeInOut" }, default: { duration: 0.6 } }}
        >
          <svg aria-hidden viewBox="0 0 200 50" preserveAspectRatio="none" className="-mt-2 block h-12 w-full">
            <path d="M40 50 L100 2 L160 50" fill="none" stroke="#00252D" strokeWidth="2" />
          </svg>

          <div className="rounded-4xl bg-linear-to-br from-[#0096C7] via-violet-500 to-pink-500 p-2 shadow-2xl shadow-violet-500/30">
            <div className="rounded-3xl border-4 border-dashed border-white/50 px-6 py-8 text-center text-white">
              <motion.span
                className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-white text-[#DB2777] shadow-xl"
                animate={still ? undefined : { rotate: [0, -14, 14, -10, 10, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.4 }}
              >
                <Lock className="h-9 w-9" aria-hidden />
              </motion.span>

              <h1 className="mt-4 text-7xl font-black tracking-tight">401</h1>
              <h2 className="mt-1 text-2xl font-extrabold">Sorry, this stall is staff only</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-white/90">
                You don’t have permission to view this page. If you think this is a mistake, sign in
                with the right account or contact support.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/login" className="inline-flex h-12 items-center gap-2 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-7 text-sm font-bold text-white shadow-lg shadow-cyan-500/40 transition hover:-translate-y-1">
            <LogIn className="h-4 w-4" aria-hidden /> Sign in
          </Link>
          <Link href="/" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-[#087F98] shadow-md transition hover:-translate-y-1">
            <Home className="h-4 w-4" aria-hidden /> Go home
          </Link>
        </div>

        <p className="mt-5 text-center text-sm text-slate-600">
          Need help?{" "}
          <Link href="/contact" className="font-bold text-[#DB2777] underline-offset-4 hover:underline">
            Contact support
          </Link>
        </p>
      </div>
    </main>
  );
}