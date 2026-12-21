"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, MapPin, Sparkles } from "lucide-react";

import { formatMoney, type Listing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

import { conditionLabel, FALLBACK_IMAGE } from "./shared";
import { WishlistButton } from "./wishlist-button";

const CONDITION_STYLES: Record<string, string> = {
  new: "bg-emerald-500 text-white",
  "like-new": "bg-cyan-500 text-white",
  used: "bg-amber-500 text-white",
  refurbished: "bg-violet-500 text-white",
};

export function ListingCard({
  listing,
  compact = false,
}: {
  listing: Listing;
  compact?: boolean;
}) {
  const [imageSrc, setImageSrc] = useState(listing.images?.[0] || FALLBACK_IMAGE);

  return (
    <article
      className={cn(
        "group relative flex h-full min-h-105 flex-col overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_15px_40px_-20px_rgba(0,47,57,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_25px_50px_-15px_rgba(8,127,152,0.45)]",
        compact && "min-h-90",
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EAF8FC]">
        <Link
          href={`/listings/${listing._id}`}
          aria-label={`View details for ${listing.title}`}
          className="block size-full"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={listing.title}
            loading="lazy"
            onError={() => setImageSrc(FALLBACK_IMAGE)}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002F39]/55 via-transparent to-transparent" />
        </Link>

        {/* Top-left badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-bold capitalize shadow-lg",
              CONDITION_STYLES[listing.condition] ?? "bg-sky-500 text-white",
            )}
          >
            {conditionLabel(listing.condition)}
          </span>
          {listing.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-3 py-1 text-xs font-bold text-white shadow-lg">
              <Sparkles className="size-3.5" aria-hidden /> Featured
            </span>
          )}
        </div>

        {/* Wishlist heart */}
        <WishlistButton listingId={listing._id} className="absolute top-3 right-3 !h-9 !w-9" />

        {/* Bottom overlays */}
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-sm font-black text-[#00252D] shadow-lg">
          {formatMoney(listing.price)}
        </span>
        {typeof listing.views === "number" && (
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            <Eye className="size-3" aria-hidden /> {listing.views}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <span className="w-fit max-w-full truncate rounded-full bg-[#E8F9FC] px-3 py-1 text-[11px] font-bold tracking-wider text-[#087F98] uppercase ring-1 ring-[#B9E8F0]">
          {listing.categoryName || "Marketplace"}
        </span>

        <h3 className="line-clamp-2 text-lg leading-snug font-extrabold text-[#00252D]">
          <Link href={`/listings/${listing._id}`} className="transition hover:text-[#087F98]">
            {listing.title}
          </Link>
        </h3>

        {compact ? null : (
          <p className="line-clamp-2 text-sm leading-6 text-slate-500">{listing.description}</p>
        )}

        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin className="size-3.5 shrink-0 text-[#F59E0B]" aria-hidden />
          <span className="truncate">{listing.location}</span>
        </p>

        <Link
          href={`/listings/${listing._id}`}
          className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#002F39] to-[#087F98] text-sm font-bold text-white shadow-md shadow-[#087F98]/30 transition-all group-hover:from-[#F59E0B] group-hover:to-[#FBBF24] group-hover:text-[#00252D] group-hover:shadow-[#F59E0B]/40"
        >
          View Details
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

export default ListingCard;