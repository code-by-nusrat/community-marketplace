import { Suspense } from "react";
import { Sparkles, ShieldCheck, Handshake, Tag } from "lucide-react";

import { ListingsCatalog } from "@/components/marketplace/listings-catalog";

function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-12 w-full max-w-md animate-pulse rounded-2xl bg-gradient-to-r from-[#D9F3F8] to-[#FFF1D6]" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-3xl border border-white bg-white/70 shadow-sm"
          >
            <div
              className={`aspect-[4/3] animate-pulse ${
                i % 3 === 0
                  ? "bg-gradient-to-br from-[#D9F3F8] to-[#EAF9FC]"
                  : i % 3 === 1
                    ? "bg-gradient-to-br from-[#FFF1D6] to-[#FFF8E8]"
                    : "bg-gradient-to-br from-[#E0F5EC] to-[#F0FBF6]"
              }`}
            />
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
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F6FAFB] via-[#EAF9FC] to-[#FFF8E8]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#45C7DF]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-40 h-96 w-96 rounded-full bg-[#F59E0B]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-[#087F98]/15 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: "radial-gradient(#45C7DF 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "linear-gradient(to bottom, black 0%, transparent 45%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 45%)",
        }}
      />

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#002F39] via-[#00505F] to-[#087F98] px-6 py-10 text-white shadow-[0_25px_60px_-20px_rgba(0,47,57,0.55)] sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#45C7DF]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-[#F59E0B]/25 blur-3xl" />

          {/* Floating tag decoration */}
          <div className="pointer-events-none absolute right-8 top-8 hidden rotate-12 rounded-2xl bg-white/10 p-4 backdrop-blur md:block">
            <Tag className="h-10 w-10 text-[#FBBF24]" />
          </div>
          <div className="pointer-events-none absolute bottom-8 right-32 hidden -rotate-6 rounded-2xl bg-white/10 p-3 backdrop-blur lg:block">
            <Sparkles className="h-7 w-7 text-[#7EE3F5]" />
          </div>

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-[#B45309]">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#F59E0B]" />
              FRESH FROM YOUR COMMUNITY
            </span>

            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              Find your next{" "}
              <span className="bg-gradient-to-r from-[#7EE3F5] via-[#45C7DF] to-[#FBBF24] bg-clip-text text-transparent">
                great deal
              </span>
              <span className="text-[#FBBF24]">.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Browse pre-loved items from people near you. Search, filter and buy with
              confidence.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/20 backdrop-blur">
                <ShieldCheck className="h-4 w-4 text-[#7EE3F5]" /> Secure payments
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/20 backdrop-blur">
                <Handshake className="h-4 w-4 text-[#FBBF24]" /> Trusted sellers
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/20 backdrop-blur">
                <Sparkles className="h-4 w-4 text-[#34D399]" /> New items daily
              </span>
            </div>
          </div>
        </div>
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