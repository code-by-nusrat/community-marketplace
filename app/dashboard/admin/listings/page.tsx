"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Eye, MapPin, Search, Star, Trash2, X } from "lucide-react";

import { AdminStatusPill } from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type Category,
  type Listing,
  type PaginationMeta,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const initialMeta: PaginationMeta = { total: 0, page: 1, limit: 20, totalPages: 1 };

type Theme = { label: string; rail: string; seg: string; text: string; hover: string; dot: string };

const STATUS_THEME: Record<string, Theme> = {
  pending: { label: "Pending", rail: "bg-amber-400", seg: "bg-amber-400", text: "text-amber-600", hover: "hover:from-amber-50", dot: "bg-amber-400" },
  approved: { label: "Approved", rail: "bg-emerald-500", seg: "bg-emerald-500", text: "text-emerald-600", hover: "hover:from-emerald-50", dot: "bg-emerald-500" },
  active: { label: "Active", rail: "bg-sky-500", seg: "bg-sky-500", text: "text-sky-600", hover: "hover:from-sky-50", dot: "bg-sky-500" },
  rejected: { label: "Rejected", rail: "bg-red-500", seg: "bg-red-500", text: "text-red-600", hover: "hover:from-red-50", dot: "bg-red-500" },
  sold: { label: "Sold", rail: "bg-violet-500", seg: "bg-violet-500", text: "text-violet-600", hover: "hover:from-violet-50", dot: "bg-violet-500" },
};
const DEFAULT_THEME: Theme = {
  label: "Other", rail: "bg-slate-300", seg: "bg-slate-300", text: "text-slate-600", hover: "hover:from-slate-50", dot: "bg-slate-300",
};

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

const selectClass =
  "h-10 w-full rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm text-[#24434C] focus-visible:border-[#48CAE4] focus-visible:ring-2 focus-visible:ring-[#48CAE4]/40 focus-visible:outline-none";

export default function AdminListingsPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(initialMeta);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");
  const [featured, setFeatured] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.categories(true)
      .then((data) => setCategories(data.categories))
      .catch(() => undefined);
  }, []);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          setLoading(true);
          try {
            const data = await adminApi.listings({
              search: search || undefined,
              status: status || undefined,
              categoryId: categoryId || undefined,
              sort,
              featured: featured || undefined,
              page,
              limit: 20,
            });
            setItems(data.data);
            setMeta(data.meta);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load listings.");
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [search, status, categoryId, sort, featured, page],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const review = async (id: string, nextStatus: "approved" | "rejected") => {
    try {
      await adminApi.reviewListing(id, { status: nextStatus });
      toast.success(`Listing ${nextStatus}.`);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to review listing.");
    }
  };

  const toggleFeatured = async (listing: Listing) => {
    try {
      await adminApi.reviewListing(listing._id, { isFeatured: !listing.isFeatured });
      toast.success(listing.isFeatured ? "Listing unfeatured." : "Listing featured.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update listing.");
    }
  };

  const remove = async (listing: Listing) => {
    if (!confirm(`Remove "${listing.title}" from the marketplace?`)) return;
    try {
      await adminApi.deleteListing(listing._id);
      toast.success("Listing removed.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove listing.");
    }
  };

  const applyFilters = () => {
    setPage(1);
    setSearch(searchInput.trim());
  };

  const reduce = useReducedMotion();
  const breakdown = Object.keys(STATUS_THEME)
    .map((key) => ({ key, count: items.filter((listing) => listing.status === key).length }))
    .filter((row) => row.count > 0);
  const featuredOnPage = items.filter((listing) => listing.isFeatured).length;
  const rowNumber = (index: number) => String((meta.page - 1) * meta.limit + index + 1).padStart(2, "0");

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* header with the big total */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
            </span>
            ADMIN · MODERATION BOARD
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Listings<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">Moderate, approve, reject, feature, or remove marketplace listings.</p>
        </div>
        <div className="text-right">
          <p className="bg-linear-to-r from-[#0E7C99] via-[#45C7DF] to-violet-500 bg-clip-text text-6xl font-black tracking-tight text-transparent tabular-nums md:text-7xl">
            {loading ? "…" : meta.total}
          </p>
          <p className="text-xs font-bold tracking-[0.2em] text-slate-500">TOTAL LISTINGS</p>
        </div>
      </motion.div>

      {/* one stretched colour bar instead of tiles */}
      <div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#EEF4F6]">
          {breakdown.map((row, i) => (
            <motion.div
              key={row.key}
              className={`h-full ${STATUS_THEME[row.key].seg}`}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${(row.count / Math.max(items.length, 1)) * 100}%` }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: "easeOut" }}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {breakdown.length === 0 ? (
            <span className="text-slate-400">No listings on this page.</span>
          ) : (
            breakdown.map((row) => (
              <span key={row.key} className="inline-flex items-center gap-2 text-slate-600">
                <span className={`h-2.5 w-2.5 rounded-full ${STATUS_THEME[row.key].dot}`} />
                <span className={`text-lg font-black tabular-nums ${STATUS_THEME[row.key].text}`}>{row.count}</span>
                {STATUS_THEME[row.key].label}
              </span>
            ))
          )}
          {featuredOnPage > 0 ? (
            <span className="inline-flex items-center gap-2 text-slate-600">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-500" />
              <span className="text-lg font-black text-yellow-600 tabular-nums">{featuredOnPage}</span>
              Featured
            </span>
          ) : null}
          <span className="ml-auto text-xs text-slate-400">counts for the current page</span>
        </div>
      </div>

      {/* filters, on the page itself */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search title or description</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") applyFilters(); }}
              placeholder="Search title or description: iPhone, desk, bicycle…"
              className="h-11 rounded-xl border-[#D7E6EB] bg-white pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
            />
          </label>
          <Button
            className="h-11 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-md shadow-[#48CAE4]/30 hover:brightness-110"
            onClick={applyFilters}
          >
            Search
          </Button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((option) => {
            const selected = status === option.value;
            const theme = STATUS_THEME[option.value];
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => { setStatus(option.value); setPage(1); }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  selected
                    ? "border-[#002F39] bg-[#002F39] text-white shadow-sm"
                    : "border-[#D7E6EB] bg-white text-slate-600 hover:border-[#45C7DF] hover:text-[#087F98]"
                }`}
              >
                {theme ? <span className={`h-2 w-2 rounded-full ${theme.dot}`} /> : null}
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Category</span>
            <select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1); }} className={selectClass}>
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Sort</span>
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className={selectClass}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="popular">Most viewed</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Featured</span>
            <select value={featured} onChange={(event) => { setFeatured(event.target.value); setPage(1); }} className={selectClass}>
              <option value="">All</option>
              <option value="true">Featured only</option>
              <option value="false">Not featured</option>
            </select>
          </label>
        </div>
      </div>

      {/* the board: open rows, no cards */}
      {loading ? (
        <div className="space-y-px" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse bg-[#EEF4F6]/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="border-y border-dashed border-[#D7E6EB] py-16 text-center">
          <p className="text-sm font-semibold text-[#24434C]">No listings match these filters</p>
          <p className="mt-1 text-xs text-slate-500">Try another status, category or search word.</p>
        </div>
      ) : (
        <ol className="border-t border-[#E0E9EC]">
          <AnimatePresence mode="popLayout" initial>
            {items.map((listing, index) => {
              const theme = STATUS_THEME[listing.status] ?? DEFAULT_THEME;
              return (
                <motion.li
                  key={listing._id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, x: -28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: 60 }}
                  transition={{ duration: 0.4, delay: Math.min(index, 10) * 0.045, ease: "easeOut" }}
                  className={`group relative grid items-center gap-x-5 gap-y-3 border-b border-[#E0E9EC] bg-linear-to-r from-transparent to-transparent py-5 pr-2 pl-6 transition-colors duration-300 hover:to-transparent ${theme.hover} lg:grid-cols-[2.5rem_minmax(0,1.6fr)_auto_minmax(0,auto)]`}
                >
                  {/* colour rail that grows in */}
                  <motion.span
                    aria-hidden
                    style={{ originY: 0 }}
                    initial={reduce ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.5, delay: Math.min(index, 10) * 0.045 + 0.1 }}
                    className={`absolute inset-y-3 left-0 w-1.5 rounded-full ${theme.rail}`}
                  />

                  <span className={`hidden text-xl font-black tabular-nums lg:block ${theme.text} opacity-60`}>
                    {rowNumber(index)}
                  </span>

                  {/* title + meta */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-bold text-[#00252D] transition-transform duration-300 group-hover:translate-x-1">
                        {listing.title}
                      </h3>
                      {listing.isFeatured ? (
                        <motion.span
                          animate={reduce ? undefined : { scale: [1, 1.18, 1] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                          className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-[10px] font-black tracking-wider text-yellow-800"
                        >
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-500" /> FEATURED
                        </motion.span>
                      ) : null}
                      <AdminStatusPill value={listing.status} />
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{listing.location || "No location"}</span>
                      <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" />{listing.views} views</span>
                      <span className="font-semibold text-sky-700">{listing.categoryName || "No category"}</span>
                      <span className="text-violet-700">by {listing.sellerName || listing.sellerId.slice(0, 8)}</span>
                      <span className="text-slate-400">{formatDate(listing.createdAt)}</span>
                    </p>
                  </div>

                  {/* price */}
                  <p className={`text-2xl font-black tracking-tight tabular-nums lg:text-right ${theme.text}`}>
                    {formatMoney(listing.price)}
                  </p>

                  {/* actions */}
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {listing.status === "pending" ? (
                      <>
                        <Button size="sm" className="h-9 rounded-full bg-emerald-600 px-4 text-white hover:bg-emerald-700" onClick={() => void review(listing._id, "approved")}>
                          <Check className="mr-1 h-3.5 w-3.5" />Approve
                        </Button>
                        <Button size="sm" variant="outline" className="h-9 rounded-full border-amber-200 bg-amber-50 px-4 text-amber-700 hover:bg-amber-100" onClick={() => void review(listing._id, "rejected")}>
                          <X className="mr-1 h-3.5 w-3.5" />Reject
                        </Button>
                      </>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      className={`h-9 rounded-full px-4 ${
                        listing.isFeatured
                          ? "border-yellow-300 bg-yellow-50 text-yellow-800 hover:bg-yellow-100"
                          : "border-[#D7E6EB] text-[#24434C] hover:bg-[#EAF9FC]"
                      }`}
                      onClick={() => void toggleFeatured(listing)}
                    >
                      <Star className={`mr-1 h-3.5 w-3.5 ${listing.isFeatured ? "fill-yellow-400 text-yellow-500" : ""}`} />
                      {listing.isFeatured ? "Unfeature" : "Feature"}
                    </Button>
                    <Button size="sm" variant="outline" className="h-9 rounded-full border-red-200 bg-red-50 px-4 text-red-700 hover:bg-red-100" onClick={() => void remove(listing)}>
                      <Trash2 className="mr-1 h-3.5 w-3.5" />Remove
                    </Button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}

      {/* pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <span className="font-semibold text-[#24434C]">
          {meta.total} listing{meta.total === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-9 rounded-full px-4" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            <ChevronLeft className="mr-1 h-4 w-4" />Previous
          </Button>
          <span className="rounded-full bg-[#EAF9FC] px-3 py-1 text-xs font-bold text-[#087F98]">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button size="sm" variant="outline" className="h-9 rounded-full px-4" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next<ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}