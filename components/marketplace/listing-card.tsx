"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatMoney, type Listing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

import { conditionLabel, FALLBACK_IMAGE } from "./shared";

export function ListingCard({
  listing,
  compact = false,
}: {
  listing: Listing;
  compact?: boolean;
}) {
  const [imageSrc, setImageSrc] = useState(listing.images?.[0] || FALLBACK_IMAGE);

  return (
    <Card
      className={cn(
        "group flex h-full min-h-105 gap-0 overflow-hidden rounded-3xl bg-white ring-1 ring-[#BFE7F1] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#03161D]/10",
        compact && "min-h-90",
      )}
    >
      <Link
        href={`/listings/${listing._id}`}
        aria-label={`View details for ${listing.title}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#EAF8FC]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={listing.title}
          loading="lazy"
          onError={() => setImageSrc(FALLBACK_IMAGE)}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[#03161D]/90 px-3 py-1 text-xs font-bold text-white">
          {conditionLabel(listing.condition)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <p className="truncate text-xs font-bold tracking-wider text-[#0A6A83] uppercase">
          {listing.categoryName || "Marketplace"}
        </p>
        <h3 className="line-clamp-2 text-lg leading-snug font-bold text-[#03161D]">
          <Link href={`/listings/${listing._id}`} className="hover:text-[#0A6A83]">
            {listing.title}
          </Link>
        </h3>
        {compact ? null : (
          <p className="line-clamp-2 text-sm text-[#2F4F58]">{listing.description}</p>
        )}
        <p className="text-xl font-extrabold text-[#03161D]">{formatMoney(listing.price)}</p>
        <p className="flex items-center gap-1 text-xs text-[#2F4F58]">
          <MapPin className="size-3.5 shrink-0 text-[#0A6A83]" aria-hidden />
          <span className="truncate">{listing.location}</span>
        </p>
        <Link
          href={`/listings/${listing._id}`}
          className={cn(
            buttonVariants(),
            "mt-auto h-10 w-full cursor-pointer rounded-xl bg-[#48CAE4] text-sm font-bold text-[#03161D] hover:bg-[#90E0EF]",
          )}
        >
          View Details
        </Link>
      </div>
    </Card>
  );
}

export default ListingCard;
