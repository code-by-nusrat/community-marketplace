import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-gradient-to-br from-[#F6FAFB] via-[#EAF9FC] to-[#FFF4DD] px-6 py-16">
      {/* Decorative blurred blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 animate-pulse rounded-full bg-[#45C7DF]/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 animate-pulse rounded-full bg-[#F59E0B]/25 blur-3xl [animation-delay:1s]" />
      <div className="pointer-events-none absolute right-1/4 top-10 h-40 w-40 animate-pulse rounded-full bg-[#087F98]/20 blur-2xl [animation-delay:2s]" />

      {/* Dotted pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(#45C7DF 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative w-full max-w-xl rounded-3xl border border-white/70 bg-white/70 p-10 text-center shadow-[0_20px_60px_-15px_rgba(0,47,57,0.25)] backdrop-blur-xl">
        {/* Floating lock illustration */}
        <div className="mx-auto mb-6 h-32 w-32">
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="lockBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#45C7DF" />
                <stop offset="100%" stopColor="#087F98" />
              </linearGradient>
              <linearGradient id="lockShackle" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>

            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 0; 0 -6; 0 0"
              dur="3s"
              repeatCount="indefinite"
            />

            <ellipse cx="60" cy="112" rx="28" ry="4" fill="#002F39" opacity="0.12" />
            <path
              d="M38 52V38a22 22 0 0 1 44 0v14"
              stroke="url(#lockShackle)"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <rect x="26" y="50" width="68" height="52" rx="14" fill="url(#lockBody)" />
            <rect x="26" y="50" width="68" height="52" rx="14" stroke="#fff" strokeOpacity="0.35" />
            <circle cx="60" cy="72" r="7" fill="#fff" />
            <rect x="57" y="75" width="6" height="14" rx="3" fill="#fff" />
            <circle cx="96" cy="30" r="3" fill="#FBBF24" />
            <circle cx="22" cy="40" r="2.5" fill="#45C7DF" />
            <circle cx="102" cy="64" r="2" fill="#087F98" />
          </svg>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-[#B45309]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#F59E0B]" />
          ACCESS DENIED
        </span>

        <h1 className="mt-5 bg-gradient-to-r from-[#002F39] via-[#087F98] to-[#45C7DF] bg-clip-text text-6xl font-black tracking-tight text-transparent sm:text-7xl">
          401
        </h1>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#00252D]">
          This area is off limits<span className="text-[#F59E0B]">.</span>
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600">
          You don’t have permission to view this page. If you think this is a mistake, sign in
          with the right account or contact support.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-xl bg-gradient-to-r from-[#002F39] to-[#087F98] px-6 text-sm font-medium text-white shadow-lg shadow-[#087F98]/30 transition hover:-translate-y-0.5"
          >
            Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-xl border border-[#B9E8F0] bg-white px-6 text-sm font-medium text-[#087F98] transition hover:-translate-y-0.5 hover:bg-[#EAF9FC]"
          >
            Go home
          </Link>
        </div>

        <p className="mt-6 text-xs text-slate-400">
          Need help?{" "}
          <Link href="/contact" className="font-semibold text-[#D97706] underline-offset-4 hover:underline">
            Contact support
          </Link>
        </p>
      </div>
    </main>
  );
}