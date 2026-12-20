"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Search, SlidersHorizontal, Tag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatMoney, publicApi, type Category, type Listing } from "@/lib/dashboard-api";

type Sort = "newest" | "price_asc" | "price_desc" | "popular";

const CONDITIONS = ["", "new", "like-new", "used", "refurbished"] as const;

function toSort(value: string | null): Sort {
  if (value === "price_asc" || value === "price_desc" || value === "popular") return value;
  return "newest";
}

export function ListingsCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamValue = searchParams.get("search") ?? searchParams.get("q") ?? "";
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Listing[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(searchParamValue);
  const [previousSearchParam, setPreviousSearchParam] = useState(searchParamValue);

  if (previousSearchParam !== searchParamValue) {
    setPreviousSearchParam(searchParamValue);
    setSearchInput(searchParamValue);
  }

  useEffect(() => {
    publicApi.categories().then((d) => setCategories(d.categories.filter((c) => c.isActive))).catch(() => undefined);
  }, []);

  const query = useMemo(() => {
    const q = searchParams.get("search") ?? searchParams.get("q") ?? "";
    const categoryId = searchParams.get("categoryId") ?? "";
    const legacyCategory = searchParams.get("category") ?? "";
    const resolvedCategoryId = categoryId || categories.find((c) => c.name.toLowerCase() === legacyCategory.toLowerCase())?._id || "";
    return {
      search: q || undefined,
      categoryId: resolvedCategoryId || undefined,
      minPrice: searchParams.get("minPrice") || undefined,
      maxPrice: searchParams.get("maxPrice") || undefined,
      condition: searchParams.get("condition") || undefined,
      location: searchParams.get("location") || undefined,
      sort: toSort(searchParams.get("sort")),
      page: searchParams.get("page") || "1",
      limit: "12",
    };
  }, [searchParams, categories]);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
      publicApi
        .listings(query)
        .then((data) => {
          if (cancelled) return;
          setItems(data.data);
          setMeta(data.meta);
        })
        .catch((err) => {
          if (!cancelled) setError(err instanceof Error ? err.message : "Could not load listings.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });
    return () => { cancelled = true; };
  }, [query]);

  function update(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    params.delete("category");
    Object.entries(next).forEach(([key, value]) => {
      if (!value) params.delete(key);
      else params.set(key, value);
    });
    if (!("page" in next)) params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#149BB5]">COMMUNITY MARKETPLACE</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">Browse listings<span className="text-[#45C7DF]">.</span></h1>
          <p className="mt-2 text-sm text-slate-500">Search real pre-owned listings, filter by what matters, and find a fair deal nearby.</p>
        </div>
        <div className="text-sm text-slate-500">{loading ? "Loading..." : `${meta.total} listing${meta.total === 1 ? "" : "s"} found`}</div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="h-fit rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#00252D]"><SlidersHorizontal className="h-4 w-4 text-[#149BB5]" /> Filters</div>
            <form onSubmit={(e) => { e.preventDefault(); update({ search: searchInput.trim() || undefined }); }} className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Search</label>
              <div className="flex gap-2">
                <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Phone, desk, bike..." className="h-10 rounded-xl border-[#DFE9EC]" />
                <Button type="submit" size="icon" className="h-10 w-10 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]"><Search className="h-4 w-4" /></Button>
              </div>
            </form>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Category</label>
              <select value={query.categoryId ?? ""} onChange={(e) => update({ categoryId: e.target.value || undefined })} className="h-10 w-full rounded-xl border border-[#DFE9EC] bg-white px-3 text-sm">
                <option value="">All categories</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Min price</label>
                <Input type="number" min={0} value={query.minPrice ?? ""} onChange={(e) => update({ minPrice: e.target.value || undefined })} placeholder="0" className="h-10 rounded-xl border-[#DFE9EC]" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Max price</label>
                <Input type="number" min={0} value={query.maxPrice ?? ""} onChange={(e) => update({ maxPrice: e.target.value || undefined })} placeholder="Any" className="h-10 rounded-xl border-[#DFE9EC]" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Condition</label>
              <select value={query.condition ?? ""} onChange={(e) => update({ condition: e.target.value || undefined })} className="h-10 w-full rounded-xl border border-[#DFE9EC] bg-white px-3 text-sm">
                {CONDITIONS.map((c) => <option key={c || "all"} value={c}>{c ? c.replace("-", " ") : "Any condition"}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Location</label>
              <Input value={query.location ?? ""} onChange={(e) => update({ location: e.target.value || undefined })} placeholder="Dhaka, Mirpur..." className="h-10 rounded-xl border-[#DFE9EC]" />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Sort</label>
              <select value={query.sort} onChange={(e) => update({ sort: e.target.value })} className="h-10 w-full rounded-xl border border-[#DFE9EC] bg-white px-3 text-sm">
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="popular">Most popular</option>
              </select>
            </div>

            <Button variant="outline" className="w-full rounded-xl border-[#D7E6EB]" onClick={() => router.replace(pathname)}>Clear filters</Button>
          </CardContent>
        </Card>

        <div className="space-y-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error} <button className="ml-2 font-semibold underline" onClick={() => update({})}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#EDF4F6]" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D7E6EB] bg-white px-6 py-16 text-center">
              <Tag className="mx-auto h-10 w-10 text-[#9CC4CE]" />
              <h2 className="mt-4 text-lg font-bold text-[#00252D]">No listings found</h2>
              <p className="mt-2 text-sm text-slate-500">Try broadening your search or clearing a filter.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <Card key={item._id} className="group overflow-hidden rounded-2xl border-[#E0E9EC] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="aspect-4/3 overflow-hidden bg-[#EEF6F8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.images[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80"} alt={item.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80"; }} />
                  </div>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-[#00252D]">{item.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p>
                      </div>
                      <Badge className="shrink-0 bg-[#E8F9FC] text-[#087F98] hover:bg-[#E8F9FC]">{item.condition}</Badge>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-lg font-extrabold text-[#00252D]">{formatMoney(item.price)}</p>
                      <p className="flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" />{item.location}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-xs font-medium text-[#159BB5]">{item.categoryName || "Listing"}</span>
                      <Button
                        nativeButton={false}
                        render={<Link href={`/listings/${item._id}`} />}
                      >
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!loading && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button variant="outline" className="rounded-xl" disabled={meta.page <= 1} onClick={() => update({ page: String(meta.page - 1) })}>Previous</Button>
              <span className="text-sm text-slate-500">Page {meta.page} of {meta.totalPages}</span>
              <Button variant="outline" className="rounded-xl" disabled={meta.page >= meta.totalPages} onClick={() => update({ page: String(meta.page + 1) })}>Next</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
