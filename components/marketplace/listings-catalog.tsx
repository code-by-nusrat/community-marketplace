"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Search, SlidersHorizontal, Sparkles, Tag, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney, publicApi, type Category, type Listing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";
import {
  AvailabilityChip,
  isSoldOut,
  LISTING_SOLD_EVENT,
  SoldOutBadge,
  usePurchasePermission,
} from "./listing-availability";
import { WishlistButton } from "./wishlist-button";

type Sort = "newest" | "price_asc" | "price_desc" | "popular";

const CONDITIONS = ["", "new", "like-new", "used", "refurbished"] as const;

const CONDITION_STYLES: Record<string, string> = {
  new: "bg-[#E6F1ED] text-[#3F7260] ring-[#CBE2D9]",
  "like-new": "bg-[#E5F1F4] text-[#35768A] ring-[#C9E1E7]",
  used: "bg-[#F8EFDF] text-[#8F6A2E] ring-[#EBDCBD]",
  refurbished: "bg-[#EDEAF5] text-[#655B8C] ring-[#DAD5EA]",
};

/* Soft colour pairs, used in turn for chips and cards. */
const TONES = [
  { main: "#3D879C", second: "#6BAFBD", soft: "#E8F3F5" },
  { main: "#AD6279", second: "#C58BA0", soft: "#F6ECEF" },
  { main: "#BF825C", second: "#CFA968", soft: "#F9F0E6" },
  { main: "#4C8673", second: "#76AD9C", soft: "#E9F3EF" },
  { main: "#6F659C", second: "#8B7BAE", soft: "#EFEDF6" },
];

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80";

const selectClass =
  "h-10 w-full rounded-xl border border-[#D5E6EA] bg-white px-3 text-sm text-[#00252D] outline-none transition focus:border-[#6BAFBD] focus:ring-2 focus:ring-[#6BAFBD]/30";
const inputClass =
  "h-10 rounded-xl border-[#D5E6EA] bg-white focus-visible:border-[#6BAFBD] focus-visible:ring-[#6BAFBD]/30";

function toSort(value: string | null): Sort {
  if (value === "price_asc" || value === "price_desc" || value === "popular") return value;
  return "newest";
}

export function ListingsCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const permission = usePurchasePermission();
  const still = Boolean(useReducedMotion());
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
    const current = searchParamValue;
    const next = searchInput.trim();
    if (next === current) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("q");
      params.delete("category");
      if (!next) params.delete("search");
      else params.set("search", next);
      params.set("page", "1");
      router.replace(`${pathname}?${params.toString()}`);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, searchParamValue, searchParams, pathname, router]);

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

  useEffect(() => {
    const onSold = (event: Event) => {
      const listingId = (event as CustomEvent<{ listingId?: string }>).detail?.listingId;
      if (!listingId) return;
      setItems((prev) =>
        prev.map((item) =>
          item._id === listingId ? { ...item, status: "sold" } : item,
        ),
      );
    };
    window.addEventListener(LISTING_SOLD_EVENT, onSold);
    return () => window.removeEventListener(LISTING_SOLD_EVENT, onSold);
  }, []);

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
            <motion.span
              aria-hidden
              className="flex h-10 w-10 items-center justify-center rounded-2xl rounded-tr-none bg-linear-to-br from-[#3D879C] to-[#7D72A6] text-white shadow-md"
              animate={still ? undefined : { rotate: [-10, 10, -10] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Tag className="h-5 w-5" />
            </motion.span>
            <h2 className="text-xl font-extrabold tracking-tight text-[#00252D]">
              {activeCategory ? activeCategory.name : "All listings"}
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#35768A] shadow-sm ring-1 ring-[#D5E6EA]">
            <Sparkles className="h-4 w-4 text-[#C29455]" />
            {loading ? "Loading..." : `${meta.total} listing${meta.total === 1 ? "" : "s"} found`}
          </span>
        </div>

        {categories.length > 0 && (
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-1 pb-2">
            {[{ _id: "", name: "All" }, ...categories].map((c, index) => {
              const tone = TONES[index % TONES.length]!;
              const selected = (query.categoryId ?? "") === c._id;
              return (
                <motion.button
                  key={c._id || "all"}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ categoryId: c._id || undefined })}
                  initial={still ? false : { opacity: 0, y: -14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: still ? 0 : index * 0.05 }}
                  whileHover={still ? undefined : { y: -3, rotate: index % 2 ? 2 : -2 }}
                  whileTap={{ scale: 0.94 }}
                  className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold shadow-sm"
                  style={
                    selected
                      ? { background: `linear-gradient(135deg, ${tone.main}, ${tone.second})`, color: "#fff" }
                      : { backgroundColor: tone.soft, color: tone.main }
                  }
                >
                  {c.name}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Filters */}
        <aside className="h-fit overflow-hidden rounded-3xl rounded-tr-none border border-white bg-white/90 shadow-[0_15px_40px_-20px_rgba(0,47,57,0.3)] backdrop-blur lg:sticky lg:top-6">
          <div className="relative flex items-center gap-2 overflow-hidden bg-linear-to-r from-[#3D879C] via-[#7A76A3] to-[#AD6279] px-5 py-4 text-sm font-bold text-white">
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-12 -skew-x-12 bg-white/20 blur-sm"
              animate={still ? undefined : { left: ["-30%", "130%"] }}
              transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 3 }}
            />
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            Filters
          </div>

          <div className="space-y-4 p-5">
            <form
              onSubmit={(e) => { e.preventDefault(); update({ search: searchInput.trim() || undefined }); }}
              className="space-y-2"
            >
              <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Search</label>
              <div className="flex gap-2">
                <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Phone, desk, bike..." className={inputClass} />
                <Button type="submit" size="icon" className="h-10 w-10 shrink-0 rounded-xl bg-linear-to-br from-[#BF825C] to-[#CFA968] text-white shadow-md hover:brightness-105">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Category</label>
              <select value={query.categoryId ?? ""} onChange={(e) => update({ categoryId: e.target.value || undefined })} className={selectClass}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Min price</label>
                <Input type="number" min={0} value={query.minPrice ?? ""} onChange={(e) => update({ minPrice: e.target.value || undefined })} placeholder="0" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Max price</label>
                <Input type="number" min={0} value={query.maxPrice ?? ""} onChange={(e) => update({ maxPrice: e.target.value || undefined })} placeholder="Any" className={inputClass} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Condition</label>
              <select value={query.condition ?? ""} onChange={(e) => update({ condition: e.target.value || undefined })} className={selectClass}>
                {CONDITIONS.map((c) => <option key={c || "all"} value={c}>{c ? c.replace("-", " ") : "Any condition"}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Location</label>
              <Input value={query.location ?? ""} onChange={(e) => update({ location: e.target.value || undefined })} placeholder="Dhaka, Mirpur..." className={inputClass} />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#35768A]">Sort</label>
              <select value={query.sort} onChange={(e) => update({ sort: e.target.value })} className={selectClass}>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="popular">Most popular</option>
              </select>
            </div>

            <Button
              variant="outline"
              className="w-full rounded-xl border-[#E7D3C2] bg-[#F9F0E6] font-semibold text-[#8F6A2E] hover:bg-[#F3E6D7]"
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
                        ? "bg-gradient-to-br from-[#DCEDF0] to-[#EEF6F7]"
                        : i % 3 === 1
                          ? "bg-gradient-to-br from-[#F4E8D8] to-[#F9F4EB]"
                          : "bg-gradient-to-br from-[#E2EFEA] to-[#F1F7F5]"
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
            <div className="relative overflow-hidden rounded-3xl border border-dashed border-[#C9E1E7] bg-white/70 px-6 py-16 text-center backdrop-blur">
              <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#6BAFBD]/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-[#CFA968]/20 blur-3xl" />
              <div className="relative">
                <motion.div
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl rounded-tr-none bg-linear-to-br from-[#3D879C] to-[#7D72A6] text-white shadow-lg"
                  animate={still ? undefined : { y: [0, -10, 0], rotate: [-12, 12, -12] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Tag className="h-8 w-8" />
                </motion.div>
                <h2 className="mt-4 text-lg font-extrabold text-[#00252D]">No listings found</h2>
                <p className="mt-2 text-sm text-slate-500">Try broadening your search or clearing a filter.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item, index) => {
                const tone = TONES[index % TONES.length]!;
                const gradient = `linear-gradient(135deg, ${tone.main}, ${tone.second})`;
                const sold = isSoldOut(item.status);
                return (
                  <motion.article
                    key={item._id}
                    initial={still ? false : { opacity: 0, y: 40, rotate: index % 2 ? 3 : -3 }}
                    whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    whileHover={still ? undefined : { y: -8 }}
                    transition={{ type: "spring", stiffness: 140, damping: 15, delay: still ? 0 : (index % 3) * 0.1 }}
                    className="group flex min-w-0 flex-col rounded-3xl rounded-tr-none p-1 shadow-lg transition-shadow hover:shadow-2xl"
                    style={{ background: gradient }}
                  >
                    <div className="flex flex-1 flex-col overflow-hidden rounded-[1.25rem] rounded-tr-none bg-white">
                      <div className="relative aspect-4/3 overflow-hidden bg-[#EEF6F8]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.images[0] || FALLBACK_IMAGE}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                        />
                        <motion.span
                          aria-hidden
                          className="pointer-events-none absolute inset-y-0 w-12 -skew-x-12 bg-white/25 blur-sm"
                          animate={still ? undefined : { left: ["-30%", "130%"] }}
                          transition={{ duration: 1.6, delay: (index % 6) * 0.4, repeat: Infinity, repeatDelay: 4 }}
                        />
                        {sold && <div className="pointer-events-none absolute inset-0 bg-[#00252D]/25" aria-hidden />}

                        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2">
                        {item.isFeatured && (
                          <motion.span
                            className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-linear-to-r from-[#C29455] to-[#CFA968] px-3 py-1 text-xs font-bold text-white shadow-lg"
                            animate={still ? undefined : { y: [0, -4, 0] }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                          >
                            <Sparkles className="h-3.5 w-3.5" /> Featured
                          </motion.span>
                        )}
                        {sold && <SoldOutBadge className="px-3 py-1 text-xs" />}
                        </div>

                        <WishlistButton listingId={item._id} className="absolute top-3 right-3 !h-9 !w-9" />

                        <motion.span
                          className="absolute bottom-3 left-3 inline-flex origin-left items-center rounded-xl rounded-tr-none py-1.5 pr-3 pl-6 text-sm font-black text-white shadow-lg"
                          style={{ background: gradient }}
                          animate={still ? undefined : { rotate: [-4, 3, -4] }}
                          transition={{ duration: 2.8, delay: (index % 4) * 0.3, repeat: Infinity, ease: "easeInOut" }}
                        >
                          <span aria-hidden className="absolute left-2 h-2 w-2 rounded-full bg-white" />
                          {formatMoney(item.price)}
                        </motion.span>
                        <span className="absolute right-3 bottom-3 inline-flex max-w-[45%] items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </span>
                      </div>

                      <div className={cn("flex flex-1 flex-col gap-3 p-5", sold && "opacity-80")}>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="min-w-0 truncate text-base font-extrabold text-[#00252D]">{item.title}</h3>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ${
                              CONDITION_STYLES[item.condition] ?? "bg-slate-100 text-slate-600 ring-slate-200"
                            }`}
                          >
                            {item.condition}
                          </span>
                        </div>

                        <AvailabilityChip status={sold ? "sold" : item.status} />

                        <p className="line-clamp-2 flex-1 text-xs leading-5 text-slate-500">{item.description}</p>

                        <div className="flex items-center justify-between gap-2 pt-1">
                         
                          <div className="flex shrink-0 items-center gap-2">
                            {sold ? (
                              <span className="inline-flex h-9 cursor-not-allowed items-center rounded-full bg-slate-200 px-4 text-sm font-bold text-slate-500 ring-1 ring-slate-300">
                                SOLD OUT
                              </span>
                            ) : (
                              permission.canPurchase &&
                              permission.userId !== item.sellerId && (
                                <Link
                                  href={`/listings/${item._id}#purchase`}
                                  className="inline-flex h-9 items-center rounded-full bg-linear-to-r from-[#BF825C] to-[#AD6279] px-4 text-sm font-bold text-white shadow-md transition hover:brightness-110"
                                >
                                  Buy now
                                </Link>
                              )
                            )}
                            <Link
                              href={`/listings/${item._id}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white shadow-md transition hover:brightness-110"
                              style={{ background: gradient }}
                            >
                              View Details
                              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          {!loading && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                className="rounded-full border-[#C9E1E7] bg-white text-[#35768A] hover:bg-[#E8F3F5]"
                disabled={meta.page <= 1}
                onClick={() => update({ page: String(meta.page - 1) })}
              >
                <ChevronLeft className="mr-1 h-4 w-4" /> Previous
              </Button>
              <span className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#00252D] shadow-sm ring-1 ring-[#D5E6EA]">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button
                variant="outline"
                className="rounded-full border-[#C9E1E7] bg-white text-[#35768A] hover:bg-[#E8F3F5]"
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