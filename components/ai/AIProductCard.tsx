"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

import { conditionLabel, FALLBACK_IMAGE } from "@/components/marketplace/shared";
import { buttonVariants } from "@/components/ui/button";
import { formatMoney, type AIAssistantListing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

/** A real, approved Bechedaw listing returned by the assistant API. */
export default function AIProductCard({
  product,
  className,
}: {
  product: AIAssistantListing;
  className?: string;
}) {
  const [imageSrc, setImageSrc] = useState(product.image || FALLBACK_IMAGE);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-white ring-1 ring-[#BFE7F1] transition-shadow hover:shadow-md hover:shadow-[#03161D]/5",
        className,
      )}
    >
      <div className="flex gap-3 p-3">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-[#EAF8FC]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={product.title}
            loading="lazy"
            onError={() => setImageSrc(FALLBACK_IMAGE)}
            className="size-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-bold tracking-wider text-[#0A6A83] uppercase">
            {product.categoryName}
          </p>
          <h4 className="mt-0.5 line-clamp-2 text-sm leading-snug font-bold text-[#03161D]">
            {product.title}
          </h4>
          <p className="mt-1 text-[15px] font-extrabold text-[#002F39]">
            {formatMoney(product.price)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#2F4F58]">
            <span className="rounded-full bg-[#EAF8FC] px-2 py-0.5 font-semibold text-[#0A6A83]">
              {conditionLabel(product.condition)}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3 shrink-0 text-[#0A6A83]" aria-hidden />
              <span className="truncate">{product.location}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#EAF0F2] px-3 py-2">
        <Link
          href={`/listings/${product.id}`}
          aria-label={`View details for ${product.title}`}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "h-8 w-full cursor-pointer rounded-lg bg-[#F0F8FA] text-xs font-bold text-[#0A6A83] hover:bg-[#DFF2F7]",
          )}
        >
          View Details
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
