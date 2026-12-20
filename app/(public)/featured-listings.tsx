"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney, publicApi, type Listing } from "@/lib/dashboard-api";

export function FeaturedListings() {
  const [items, setItems] = useState<Listing[]>([]);

  useEffect(() => {
    let cancelled = false;
    publicApi
      .listings({ limit: "6", sort: "newest" })
      .then((data) => {
        if (!cancelled) setItems(data.data.slice(0, 6));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="bg-[#F6FAFB] px-6 py-24 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-[0.14em] text-[#149BB5] uppercase">Fresh finds</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-[#00252D] md:text-5xl">Latest listings</h2>
            <p className="mt-3 text-lg text-slate-500">Real products from approved community sellers.</p>
          </div>
          <Link href="/listings" className="inline-flex items-center gap-2 font-semibold text-[#0E7C99] hover:underline">
            Browse all <ArrowRight className="size-4.5" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <Card key={item._id} className="group overflow-hidden rounded-2xl border-[#E0E9EC] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="aspect-4/3 overflow-hidden bg-[#EEF6F8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.images[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80"} alt={item.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
              </div>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#159BB5]">{item.categoryName || "Listing"}</p>
                    <h3 className="mt-1 truncate text-lg font-bold text-[#00252D]">{item.title}</h3>
                  </div>
                  <Badge className="shrink-0 bg-[#E8F9FC] text-[#087F98] hover:bg-[#E8F9FC]">{item.condition}</Badge>
                </div>
                <p className="line-clamp-2 text-sm text-slate-500">{item.description}</p>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div>
                    <p className="text-xl font-extrabold text-[#00252D]">{formatMoney(item.price)}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" />{item.location}</p>
                  </div>
                  <Button
                   nativeButton={false}
                  render={<Link href={`/listings/${item._id}`} />}>
                  View Details
                 </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
