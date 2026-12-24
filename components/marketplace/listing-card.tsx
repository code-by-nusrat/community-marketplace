"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Eye, MapPin, Sparkles } from "lucide-react";

import { formatMoney, type Listing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

import {
  AvailabilityChip,
  CardPurchaseAction,
  isSoldOut,
  SoldOutBadge,
  useListingSoldState,
} from "./listing-availability";
import { conditionLabel, FALLBACK_IMAGE } from "./shared";
import { WishlistButton } from "./wishlist-button";

const CONDITION_STYLES: Record<string, string> = {
  new: "bg-[#4C8673] text-white",
  "like-new": "bg-[#3D879C] text-white",
  used: "bg-[#B9874A] text-white",
  refurbished: "bg-[#7D72A6] text-white",
};

/* Soft colour pairs; each listing always gets the same one. */
const TONES = [
  { main: "#3D879C", second: "#6BAFBD", soft: "#E8F3F5" },
  { main: "#AD6279", second: "#C58BA0", soft: "#F6ECEF" },
  { main: "#BF825C", second: "#CFA968", soft: "#F9F0E6" },
  { main: "#4C8673", second: "#76AD9C", soft: "#E9F3EF" },
  { main: "#6F659C", second: "#8B7BAE", soft: "#EFEDF6" },
];

export function ListingCard({
  listing,
  compact = false,
}: {
  listing: Listing;
  compact?: boolean;
}) {
  const [imageSrc, setImageSrc] = useState(listing.images?.[0] || FALLBACK_IMAGE);
  const soldEvent = useListingSoldState(listing._id);
  const sold = isSoldOut(listing.status) || soldEvent;

  const still = Boolean(useReducedMotion());
  const seed = Array.from(String(listing._id)).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const tone = TONES[seed % TONES.length]!;
  const gradient = `linear-gradient(135deg, ${tone.main}, ${tone.second})`;

  return (
    <motion.article
      initial={still ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={still ? undefined : { y: -8, rotate: seed % 2 ? 1 : -1 }}
      transition={{ type: "spring", stiffness: 140, damping: 15 }}
      className={cn(
        "group flex h-full min-h-105 flex-col rounded-3xl rounded-tr-none p-1 shadow-lg transition-shadow hover:shadow-2xl",
        compact && "min-h-90",
      )}
      style={{ background: gradient }}
    >
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-[1.25rem] rounded-tr-none bg-white">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#E8F3F5]">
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
          {sold && <div className="pointer-events-none absolute inset-0 bg-[#00252D]/25" aria-hidden />}
        </Link>

        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-12 -skew-x-12 bg-white/25 blur-sm"
          animate={still ? undefined : { left: ["-30%", "130%"] }}
          transition={{ duration: 1.6, delay: (seed % 6) * 0.4, repeat: Infinity, repeatDelay: 4 }}
        />

        {/* Top-left badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-bold capitalize shadow-lg",
              CONDITION_STYLES[listing.condition] ?? "bg-slate-500 text-white",
            )}
          >
            {conditionLabel(listing.condition)}
          </span>
          {listing.isFeatured && (
            <motion.span
              className="inline-flex items-center gap-1 rounded-full bg-linear-to-r from-[#C29455] to-[#CFA968] px-3 py-1 text-xs font-bold text-white shadow-lg"
              animate={still ? undefined : { y: [0, -4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="size-3.5" aria-hidden /> Featured
            </motion.span>
          )}
          {sold && <SoldOutBadge className="px-3 py-1 text-xs" />}
        </div>

        {/* Wishlist heart */}
        <WishlistButton listingId={listing._id} className="absolute top-3 right-3 !h-9 !w-9" />

        {/* Bottom overlays */}
        <motion.span
          className="pointer-events-none absolute bottom-3 left-3 inline-flex origin-left items-center rounded-xl rounded-tr-none py-1.5 pr-3 pl-6 text-sm font-black text-white shadow-lg"
          style={{ background: gradient }}
          animate={still ? undefined : { rotate: [-4, 3, -4] }}
          transition={{ duration: 2.8, delay: (seed % 4) * 0.3, repeat: Infinity, ease: "easeInOut" }}
        >
          <span aria-hidden className="absolute left-2 size-2 rounded-full bg-white" />
          {formatMoney(listing.price)}
        </motion.span>
        {typeof listing.views === "number" && (
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            <Eye className="size-3" aria-hidden /> {listing.views}
          </span>
        )}
      </div>

      {/* Body */}
      <div className={cn("flex flex-1 flex-col gap-2.5 p-5", sold && "opacity-80")}>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="w-fit max-w-full truncate rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase"
            style={{ backgroundColor: tone.soft, color: tone.main }}
          >
            {listing.categoryName || "Marketplace"}
          </span>
          <AvailabilityChip status={sold ? "sold" : listing.status} />
        </div>

        <h3 className="line-clamp-2 text-lg leading-snug font-extrabold text-[#00252D]">
          <Link href={`/listings/${listing._id}`} className="transition hover:text-[#35768A]">
            {listing.title}
          </Link>
        </h3>

        {compact ? null : (
          <p className="line-clamp-2 text-sm leading-6 text-slate-500">{listing.description}</p>
        )}

        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin className="size-3.5 shrink-0 text-[#C29455]" aria-hidden />
          <span className="truncate">{listing.location}</span>
        </p>

        <div className="mt-auto flex items-center gap-2">
          <Link
            href={`/listings/${listing._id}`}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-bold text-white shadow-md transition hover:brightness-110"
            style={{ background: gradient }}
          >
            View Details
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <CardPurchaseAction
            listingId={listing._id}
            sellerId={listing.sellerId}
            status={listing.status}
          />
        </div>
      </div>
      </div>
    </motion.article>
  );
}

export default ListingCard;