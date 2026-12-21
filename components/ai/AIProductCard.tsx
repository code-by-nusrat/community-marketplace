"use client";

import { useState } from "react";
import { Info, MapPin } from "lucide-react";

import { conditionLabel } from "@/components/marketplace/shared";
import { Button } from "@/components/ui/button";
import { formatMoney, type Listing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

export type AIProduct = {
  id: string;
  title: string;
  price: number;
  condition: Listing["condition"];
  location: string;
  image: string;
  category: string;
};

/**
 * DEMO DATA ONLY.
 * These sample products exist purely to demonstrate the recommendation card UI.
 * They are not linked to MongoDB, the marketplace catalog, or any AI provider.
 */
export const DEMO_PRODUCTS: AIProduct[] = [
  {
    id: "demo-phone-iphone-12",
    title: "iPhone 12 Pro — 128 GB",
    price: 28500,
    condition: "like-new",
    location: "Dhaka",
    image: "/gadgets-1515940175183-6798529cb860.avif",
    category: "Phones",
  },
  {
    id: "demo-phone-galaxy-s21",
    title: "Samsung Galaxy S21 FE — 256 GB",
    price: 24000,
    condition: "used",
    location: "Dhaka",
    image: "/gadgets-1515940175183-6798529cb860.avif",
    category: "Phones",
  },
  {
    id: "demo-phone-redmi-note",
    title: "Redmi Note 12 — 128 GB",
    price: 18500,
    condition: "like-new",
    location: "Chattogram",
    image: "/gadgets-1515940175183-6798529cb860.avif",
    category: "Phones",
  },
  {
    id: "demo-desk-wooden",
    title: "Solid Wood Study Desk",
    price: 6500,
    condition: "used",
    location: "Dhaka",
    image: "/furniture-1687075196943-8e5bf699c760.avif",
    category: "Furniture",
  },
  {
    id: "demo-shelf-ikea",
    title: "IKEA Bookshelf — White",
    price: 4200,
    condition: "used",
    location: "Dhaka",
    image: "/furniture2-addb-495c-83bc-116f01a9e363.png",
    category: "Furniture",
  },
  {
    id: "demo-laptop-thinkpad",
    title: "Lenovo ThinkPad E14 — Core i5",
    price: 32000,
    condition: "like-new",
    location: "Dhaka",
    image: "/gadgets-1515940175183-6798529cb860.avif",
    category: "Laptops",
  },
  {
    id: "demo-laptop-pavilion",
    title: "HP Pavilion 15 — Core i5",
    price: 27500,
    condition: "used",
    location: "Sylhet",
    image: "/gadgets-1515940175183-6798529cb860.avif",
    category: "Laptops",
  },
];

export default function AIProductCard({
  product,
  className,
}: {
  product: AIProduct;
  className?: string;
}) {
  const [showDemoNote, setShowDemoNote] = useState(false);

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
            src={product.image}
            alt={`Sample image: ${product.title}`}
            loading="lazy"
            className="size-full object-cover"
          />
          <span className="absolute right-1 bottom-1 rounded-md bg-[#03161D]/85 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-white">
            DEMO
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-bold tracking-wider text-[#0A6A83] uppercase">
            {product.category}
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
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowDemoNote((current) => !current)}
          aria-expanded={showDemoNote}
          className="h-8 w-full cursor-pointer rounded-lg bg-[#F0F8FA] text-xs font-bold text-[#0A6A83] hover:bg-[#DFF2F7]"
        >
          View Details
        </Button>
        {showDemoNote ? (
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-[#2F4F58]">
            <Info className="mt-0.5 size-3 shrink-0 text-[#0A6A83]" aria-hidden />
            Sample recommendation only — not a live listing, so no detail page is linked in demo
            mode.
          </p>
        ) : null}
      </div>
    </div>
  );
}
