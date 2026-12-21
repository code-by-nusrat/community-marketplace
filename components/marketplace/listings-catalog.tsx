"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Search, SlidersHorizontal, Sparkles, Tag, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney, publicApi, type Category, type Listing } from "@/lib/dashboard-api";
import { WishlistButton } from "./wishlist-button";

type Sort = "newest" | "price_asc" | "price_desc" | "popular";

const CONDITIONS = ["", "new", "like-new", "used", "refurbished"] as const;

const CONDITION_STYLES: Record<string, string> = {
  new: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  "like-new": "bg-cyan-100 text-cyan-700 ring-cyan-200",
  used: "bg-amber-100 text-amber-700 ring-amber-200",
  refurbished: "bg-violet-100 text-violet-700 ring-violet-200",
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80";

const selectClass =
  "h-10 w-full rounded-xl border border-[#D7EDF2] bg-white px-3 text-sm text-[#00252D] outline-none transition focus:border-[#45C7DF] focus:ring-2 focus:ring-[#45C7DF]/30";
const inputClass =
  "h-10 rounded-xl border-[#D7EDF2] bg-white focus-visible:border-[#45C7DF] focus-visible:ring-[#45C7DF]/30";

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

  const activeCategory = categories.find((c) => c._id === query.categoryId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Results bar + category chips */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-[#45C7DF] to-[#F59E0B]" />
            <h2 className="text-xl font-extrabold tracking-tight text-[#00252D]">
              {activeCategory ? activeCategory.name : "All listings"}
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#087F98] shadow-sm ring-1 ring-[#D7EDF2]">
            <Sparkles className="h-4 w-4 text-[#F59E0B]" />
            {loading ? "Loading..." : `${meta.total} listing${meta.total === 1 ? "" : "s"} found`}
          </span>
        </div>

        {categories.length > 0 && (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            <button
              type="button"
              onClick={() => update({ categoryId: undefined })}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${
                !query.categoryId
                  ? "bg-gradient-to-r from-[#002F39] to-[#087F98] text-white shadow-lg shadow-[#087F98]/30"
                  : "bg-white text-slate-600 ring-1 ring-[#D7EDF2] hover:bg-[#EAF9FC]"
              }`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => update({ categoryId: c._id })}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${
                  query.categoryId === c._id
                    ? "bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#00252D] shadow-lg shadow-[#F59E0B]/30"
                    : "bg-white text-slate-600 ring-1 ring-[#D7EDF2] hover:bg-[#FFF4DD]"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Filters */}
        <aside className="h-fit overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-[0_15px_40px_-20px_rgba(0,47,57,0.3)] backdrop-blur lg:sticky lg:top-6">
          <div className="flex items-center gap-2 bg-gradient-to-r from-[#002F39] via-[#00505F] to-[#087F98] px-5 py-4 text-sm font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
              <SlidersHorizontal className="h-4 w-4 text-[#7EE3F5]" />
            </span>
            Filters
          </div>

          <div className="space-y-4 p-5">
            <form
              onSubmit={(e) => { e.preventDefault(); update({ search: searchInput.trim() || undefined }); }}
              className="space-y-2"
            >
              <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Search</label>
              <div className="flex gap-2">
                <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Phone, desk, bike..." className={inputClass} />
                <Button type="submit" size="icon" className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#FBBF24] text-[#00252D] shadow-md shadow-[#F59E0B]/30 hover:brightness-105">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Category</label>
              <select value={query.categoryId ?? ""} onChange={(e) => update({ categoryId: e.target.value || undefined })} className={selectClass}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Min price</label>
                <Input type="number" min={0} value={query.minPrice ?? ""} onChange={(e) => update({ minPrice: e.target.value || undefined })} placeholder="0" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Max price</label>
                <Input type="number" min={0} value={query.maxPrice ?? ""} onChange={(e) => update({ maxPrice: e.target.value || undefined })} placeholder="Any" className={inputClass} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Condition</label>
              <select value={query.condition ?? ""} onChange={(e) => update({ condition: e.target.value || undefined })} className={selectClass}>
                {CONDITIONS.map((c) => <option key={c || "all"} value={c}>{c ? c.replace("-", " ") : "Any condition"}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Location</label>
              <Input value={query.location ?? ""} onChange={(e) => update({ location: e.target.value || undefined })} placeholder="Dhaka, Mirpur..." className={inputClass} />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#087F98]">Sort</label>
              <select value={query.sort} onChange={(e) => update({ sort: e.target.value })} className={selectClass}>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="popular">Most popular</option>
              </select>
            </div>

            <Button
              variant="outline"
              className="w-full rounded-xl border-[#FDE6B0] bg-[#FFF8E8] font-semibold text-[#B45309] hover:bg-[#FFF1D6]"
              onClick={() => router.replace(pathname)}
            >
              <X className="mr-1 h-4 w-4" /> Clear filters
            </Button>
          </div>
        </aside>

        {/* Results */}
        <div className="space-y-5">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error} <button className="ml-2 font-semibold underline" onClick={() => update({})}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-3xl border border-white bg-white/70 shadow-sm">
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
          ) : items.length === 0 ? (
            <div className="relative overflow-hidden rounded-3xl border border-dashed border-[#B9E8F0] bg-white/70 px-6 py-16 text-center backdrop-blur">
              <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#45C7DF]/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-[#F59E0B]/20 blur-3xl" />
              <div className="relative">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#45C7DF] to-[#087F98] text-white shadow-lg shadow-[#087F98]/30">
                  <Tag className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-[#00252D]">No listings found</h2>
                <p className="mt-2 text-sm text-slate-500">Try broadening your search or clearing a filter.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item._id}
                  className="group overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_15px_40px_-20px_rgba(0,47,57,0.35)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_25px_50px_-15px_rgba(8,127,152,0.45)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF6F8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.images[0] || FALLBACK_IMAGE}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002F39]/50 via-transparent to-transparent" />

                    {item.isFeatured && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-3 py-1 text-xs font-bold text-white shadow-lg">
                        <Sparkles className="h-3.5 w-3.5" /> Featured
                      </span>
                    )}

                    <WishlistButton listingId={item._id} className="absolute right-3 top-3 !h-9 !w-9" />

                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-sm font-black text-[#00252D] shadow-lg">
                      {formatMoney(item.price)}
                    </span>
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                      <MapPin className="h-3 w-3" />
                      {item.location}
                    </span>
                  </div>

                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 truncate text-base font-extrabold text-[#00252D]">{item.title}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ${
                          CONDITION_STYLES[item.condition] ?? "bg-sky-100 text-sky-700 ring-sky-200"
                        }`}
                      >
                        {item.condition}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="rounded-full bg-[#E8F9FC] px-3 py-1 text-xs font-semibold text-[#087F98]">
                        {item.categoryName || "Listing"}
                      </span>
                      <Link
                        href={`/listings/${item._id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#002F39] to-[#087F98] px-4 text-sm font-semibold text-white shadow-md shadow-[#087F98]/30 transition group-hover:from-[#F59E0B] group-hover:to-[#FBBF24] group-hover:text-[#00252D] group-hover:shadow-[#F59E0B]/40"
                      >
                        View Details
                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                className="rounded-xl border-[#B9E8F0] bg-white text-[#087F98] hover:bg-[#EAF9FC]"
                disabled={meta.page <= 1}
                onClick={() => update({ page: String(meta.page - 1) })}
              >
                <ChevronLeft className="mr-1 h-4 w-4" /> Previous
              </Button>
              <span className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#00252D] shadow-sm ring-1 ring-[#D7EDF2]">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="outline"
                className="rounded-xl border-[#B9E8F0] bg-white text-[#087F98] hover:bg-[#EAF9FC]"
                disabled={meta.page >= meta.totalPages}
                onClick={() => update({ page: String(meta.page + 1) })}
              >
                Next <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}