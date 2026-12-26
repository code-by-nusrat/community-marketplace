
"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Search,
  Star,
  Trash2,
  X,
  SlidersHorizontal,
  LayoutGrid,
  Sparkles,
  Package,
  TrendingUp,
} from "lucide-react";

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

const initialMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 1,
};

type Theme = {
  label: string;
  rail: string;
  seg: string;
  text: string;
  dot: string;
};

const STATUS_THEME: Record<string, Theme> = {
  pending: {
    label: "Pending",
    rail: "bg-amber-400",
    seg: "bg-amber-400",
    text: "text-amber-700",
    dot: "bg-amber-400",
  },
  approved: {
    label: "Approved",
    rail: "bg-emerald-500",
    seg: "bg-emerald-500",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  active: {
    label: "Active",
    rail: "bg-sky-500",
    seg: "bg-sky-500",
    text: "text-sky-700",
    dot: "bg-sky-500",
  },
  rejected: {
    label: "Rejected",
    rail: "bg-red-500",
    seg: "bg-red-500",
    text: "text-red-700",
    dot: "bg-red-500",
  },
  sold: {
    label: "Sold",
    rail: "bg-violet-500",
    seg: "bg-violet-500",
    text: "text-violet-700",
    dot: "bg-violet-500",
  },
};

const DEFAULT_THEME: Theme = {
  label: "Other",
  rail: "bg-slate-300",
  seg: "bg-slate-300",
  text: "text-slate-600",
  dot: "bg-slate-300",
};

const STATUS_FILTERS = [
  { value: "", label: "All listings" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

const selectClass =
  "h-11 w-full rounded-xl border border-[#DCE9ED] bg-[#FAFCFD] px-3 text-sm font-medium text-[#24434C] outline-none transition-all focus:border-[#48CAE4] focus:ring-4 focus:ring-[#48CAE4]/15";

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

  const reduce = useReducedMotion();

  useEffect(() => {
    adminApi.categories(true)
      .then((data) => setCategories(data.categories))
      .catch(() => undefined);
  }, []);

  const load = useCallback(
    async () => {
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
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load listings.",
        );
      } finally {
        setLoading(false);
      }
    },
    [search, status, categoryId, sort, featured, page],
  );

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const review = async (
    id: string,
    nextStatus: "approved" | "rejected",
  ) => {
    try {
      await adminApi.reviewListing(id, { status: nextStatus });
      toast.success(`Listing ${nextStatus}.`);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to review listing.",
      );
    }
  };

  const toggleFeatured = async (listing: Listing) => {
    try {
      await adminApi.reviewListing(listing._id, {
        isFeatured: !listing.isFeatured,
      });

      toast.success(
        listing.isFeatured
          ? "Listing unfeatured."
          : "Listing featured.",
      );

      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update listing.",
      );
    }
  };

  const remove = async (listing: Listing) => {
    if (!confirm(`Remove "${listing.title}" from the marketplace?`)) return;

    try {
      await adminApi.deleteListing(listing._id);
      toast.success("Listing removed.");
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove listing.",
      );
    }
  };

  const applyFilters = () => {
    setPage(1);
    setSearch(searchInput.trim());
  };

  const breakdown = Object.keys(STATUS_THEME)
    .map((key) => ({
      key,
      count: items.filter((listing) => listing.status === key).length,
    }))
    .filter((row) => row.count > 0);

  const featuredOnPage = items.filter(
    (listing) => listing.isFeatured,
  ).length;

  const pendingOnPage = items.filter(
    (listing) => listing.status === "pending",
  ).length;

  const rowNumber = (index: number) =>
    String((meta.page - 1) * meta.limit + index + 1).padStart(2, "0");

  const cardVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        delay: Math.min(index, 8) * 0.035,
      },
    }),
    exit: { opacity: 0, scale: 0.98 },
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">

      {/* HERO */}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative isolate overflow-hidden rounded-[30px] border border-[#D9EFF2] bg-gradient-to-br from-[#DDF8FC] via-[#F5FBFC] to-[#FFF3DE] p-6 shadow-sm sm:p-9"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-[#48CAE4]/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 -z-10 h-48 w-72 rounded-full bg-pink-200/30 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/85 px-3 py-1.5 text-[11px] font-extrabold tracking-[0.16em] text-[#087F98] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              ADMIN · LISTINGS
            </div>

            <h1 className="text-4xl font-black tracking-tight text-[#00252D] sm:text-5xl">
              Listing{" "}
              <span className="bg-gradient-to-r from-[#0096C7] via-[#4779D9] to-[#D946A6] bg-clip-text text-transparent">
                Studio.
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#526C75] sm:text-base">
              Manage marketplace listings, review submissions, and keep
              Bechedaw a safe and trusted community marketplace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
            <div className="relative overflow-hidden rounded-2xl border border-[#BDE8EF] bg-white/75 p-4 shadow-sm backdrop-blur">
              <div className="flex items-center gap-2 text-xs font-bold text-[#607B84]">
                <span className="rounded-lg bg-[#DDF7FC] p-2 text-[#0096C7]">
                  <Package className="h-4 w-4" />
                </span>
                Total listings
              </div>

              <motion.p
                key={meta.total}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 text-3xl font-black text-[#00252D] tabular-nums"
              >
                {loading ? "..." : meta.total}
              </motion.p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[#F5E2B9] bg-white/75 p-4 shadow-sm backdrop-blur">
              <div className="flex items-center gap-2 text-xs font-bold text-[#607B84]">
                <span className="rounded-lg bg-amber-100 p-2 text-amber-600">
                  <Eye className="h-4 w-4" />
                </span>
                Pending review
              </div>

              <p className="mt-3 text-3xl font-black text-amber-600 tabular-nums">
                {loading ? "..." : pendingOnPage}
              </p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute right-8 top-8 hidden rotate-6 rounded-2xl bg-[#0096C7] p-3 text-white shadow-lg sm:block">
          <Package className="h-6 w-6" />
        </div>
      </motion.section>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Pending",
            count: pendingOnPage,
            icon: Eye,
            color: "text-amber-600",
            bg: "bg-amber-50",
            gradient: "from-amber-400 to-orange-300",
          },
          {
            label: "Featured",
            count: featuredOnPage,
            icon: Star,
            color: "text-violet-600",
            bg: "bg-violet-50",
            gradient: "from-violet-500 to-fuchsia-400",
          },
          {
            label: "On this page",
            count: items.length,
            icon: LayoutGrid,
            color: "text-cyan-700",
            bg: "bg-cyan-50",
            gradient: "from-cyan-500 to-sky-400",
          },
        ].map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              whileHover={reduce ? undefined : { y: -3 }}
              className="group relative overflow-hidden rounded-2xl border border-[#E1EDF0] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.gradient}`} />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#71868D]">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-black text-[#00252D] tabular-nums">
                    {loading ? "..." : stat.count}
                  </p>
                </div>

                <div className={`rounded-2xl p-4 ${stat.bg} ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* STATUS BREAKDOWN */}
      <section className="rounded-2xl border border-[#E1EDF0] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#00252D]">Marketplace overview</h2>
            <p className="mt-1 text-xs text-[#82949A]">
              Listing status distribution on the current page
            </p>
          </div>

          <span className="rounded-full border border-[#CDEEF3] bg-[#EAF9FC] px-3 py-1 text-xs font-bold text-[#087F98]">
            {items.length} records
          </span>
        </div>

        <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
          {breakdown.map((row, index) => (
            <motion.div
              key={row.key}
              initial={reduce ? false : { width: 0 }}
              animate={{
                width: `${(row.count / Math.max(items.length, 1)) * 100}%`,
              }}
              transition={{ duration: 0.65, delay: index * 0.06 }}
              className={`${STATUS_THEME[row.key].seg} first:rounded-l-full last:rounded-r-full`}
            />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          {breakdown.length === 0 ? (
            <span className="text-sm text-slate-400">
              No listings on this page.
            </span>
          ) : (
            breakdown.map((row) => (
              <div key={row.key} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${STATUS_THEME[row.key].dot}`} />
                <span className="text-sm text-[#71868D]">
                  {STATUS_THEME[row.key].label}
                </span>
                <span className={`text-sm font-black ${STATUS_THEME[row.key].text}`}>
                  {row.count}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* FILTER PANEL */}
      <section className="space-y-5 rounded-2xl border border-[#E1EDF0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#E4F8FB] p-2.5 text-[#0786A0]">
            <SlidersHorizontal className="h-5 w-5" />
          </div>

          <div>
            <h2 className="font-bold text-[#00252D]">Find listings</h2>
            <p className="text-xs text-[#82949A]">
              Search and customize your moderation view
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8DA2A9]" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") applyFilters();
              }}
              placeholder="Search products, titles, descriptions..."
              className="h-12 rounded-xl border-[#DCE9ED] bg-[#FAFCFD] pl-11 text-[#24434C] placeholder:text-[#98AAB0] focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/20"
            />
          </div>

          <Button
            onClick={applyFilters}
            className="h-12 rounded-xl bg-gradient-to-r from-[#0096B7] to-[#48CAE4] px-7 font-bold text-[#00313B] shadow-sm transition-all hover:brightness-105"
          >
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button>
        </div>

        {/* STATUS FILTERS */}
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#82949A]">
            Filter by status
          </p>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((option) => {
              const selected = status === option.value;
              const theme = STATUS_THEME[option.value];

              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setStatus(option.value);
                    setPage(1);
                  }}
                  className={`rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                    selected
                      ? "border-[#0096B7] bg-[#0096B7] text-white shadow-sm"
                      : "border-[#DCE9ED] bg-white text-[#526C75] hover:border-[#48CAE4] hover:bg-[#EAF9FC] hover:text-[#087F98]"
                  }`}
                >
                  {theme ? (
                    <span className={`mr-2 inline-block h-2 w-2 rounded-full ${theme.dot}`} />
                  ) : null}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* SELECT FILTERS */}
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-2">
            <span className="text-xs font-bold text-[#526C75]">Category</span>
            <select
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-bold text-[#526C75]">Sort listings</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="popular">Most viewed</option>
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-bold text-[#526C75]">Featured status</span>
            <select
              value={featured}
              onChange={(event) => {
                setFeatured(event.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All listings</option>
              <option value="true">Featured only</option>
              <option value="false">Not featured</option>
            </select>
          </label>
        </div>
      </section>

      {/* LISTINGS */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-[#00252D]">
              Marketplace listings
            </h2>
            <p className="mt-1 text-xs text-[#82949A]">
              Review and manage marketplace products
            </p>
          </div>

          <span className="rounded-full border border-[#DCE9ED] bg-white px-4 py-2 text-xs font-bold text-[#087F98]">
            {meta.total} total results
          </span>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-2xl border border-[#E1EDF0] bg-white"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border-2 border-dashed border-[#CDE8ED] bg-white px-5 py-16 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF9FC] text-[#0786A0]">
              <Package className="h-8 w-8" />
            </div>

            <h3 className="text-lg font-bold text-[#00252D]">
              No listings found
            </h3>

            <p className="mt-2 text-sm text-[#82949A]">
              Try changing your search or filters.
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map((listing, index) => {
                const theme =
                  STATUS_THEME[listing.status] ?? DEFAULT_THEME;

                return (
                  <motion.article
                    key={listing._id}
                    custom={index}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout={!reduce}
                    whileHover={reduce ? undefined : { y: -2 }}
                    className="group relative overflow-hidden rounded-2xl border border-[#E1EDF0] bg-white shadow-sm transition-all hover:border-[#A9DFE8] hover:shadow-md"
                  >
                    <div className={`absolute inset-y-0 left-0 w-1 ${theme.rail}`} />

                    <div className="p-5 pl-7 sm:p-6 sm:pl-8">
                      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

                        {/* LISTING DETAILS */}
                        <div className="min-w-0 flex-1">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black tracking-widest text-[#A0B2B8]">
                              #{rowNumber(index)}
                            </span>

                            <AdminStatusPill value={listing.status} />

                            {listing.isFeatured && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-black tracking-wider text-amber-700">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                                FEATURED
                              </span>
                            )}
                          </div>

                          <h3 className="break-words text-lg font-extrabold text-[#00252D] transition-colors group-hover:text-[#0786A0] sm:text-xl">
                            {listing.title}
                          </h3>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#71868D]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-[#0096C7]" />
                              {listing.location || "No location"}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <Eye className="h-3.5 w-3.5 text-violet-500" />
                              {listing.views} views
                            </span>

                            <span className="font-semibold text-[#0786A0]">
                              {listing.categoryName || "No category"}
                            </span>

                            <span>
                              by{" "}
                              <span className="font-semibold text-[#405C65]">
                                {listing.sellerName || listing.sellerId.slice(0, 8)}
                              </span>
                            </span>

                            <span>{formatDate(listing.createdAt)}</span>
                          </div>
                        </div>

                        {/* PRICE AND ACTIONS */}
                        <div className="flex flex-col gap-4 border-t border-dashed border-[#E1EDF0] pt-4 xl:min-w-[310px] xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
                          <div className="flex items-center justify-between gap-4 xl:justify-end">
                            <span className="text-xs font-semibold text-[#82949A] xl:hidden">
                              LISTING PRICE
                            </span>

                            <p className={`text-2xl font-black tracking-tight ${theme.text}`}>
                              {formatMoney(listing.price)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                            {listing.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  className="h-9 rounded-full bg-emerald-600 px-4 text-white hover:bg-emerald-700"
                                  onClick={() =>
                                    void review(listing._id, "approved")
                                  }
                                >
                                  <Check className="mr-1.5 h-3.5 w-3.5" />
                                  Approve
                                </Button>

                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-9 rounded-full border-amber-200 bg-amber-50 px-4 text-amber-700 hover:bg-amber-100"
                                  onClick={() =>
                                    void review(listing._id, "rejected")
                                  }
                                >
                                  <X className="mr-1.5 h-3.5 w-3.5" />
                                  Reject
                                </Button>
                              </>
                            )}

                            <Button
                              size="sm"
                              variant="outline"
                              className={`h-9 rounded-full px-4 ${
                                listing.isFeatured
                                  ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                  : "border-[#DCE9ED] bg-white text-[#24434C] hover:border-[#48CAE4] hover:bg-[#EAF9FC]"
                              }`}
                              onClick={() => void toggleFeatured(listing)}
                            >
                              <Star
                                className={`mr-1.5 h-3.5 w-3.5 ${
                                  listing.isFeatured
                                    ? "fill-amber-400 text-amber-500"
                                    : ""
                                }`}
                              />
                              {listing.isFeatured ? "Unfeature" : "Feature"}
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              className="h-9 rounded-full border-red-200 bg-red-50 px-4 text-red-600 hover:bg-red-100"
                              onClick={() => void remove(listing)}
                            >
                              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* PAGINATION */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E1EDF0] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="font-bold text-[#00252D]">
            {meta.total} listing{meta.total === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-xs text-[#82949A]">
            Page {meta.page} of {meta.totalPages}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-10 rounded-xl border-[#DCE9ED] px-4 text-[#24434C] hover:border-[#48CAE4] hover:bg-[#EAF9FC]"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            Previous
          </Button>

          <span className="min-w-24 rounded-xl bg-[#EAF9FC] px-3 py-2 text-center text-xs font-black text-[#087F98]">
            {meta.page} / {meta.totalPages}
          </span>

          <Button
            size="sm"
            variant="outline"
            className="h-10 rounded-xl border-[#DCE9ED] px-4 text-[#24434C] hover:border-[#48CAE4] hover:bg-[#EAF9FC]"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
