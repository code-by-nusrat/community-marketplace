"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Star, Trash2, X } from "lucide-react";

import { AdminStatusPill } from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Listings<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Moderate, approve, reject, feature, or remove marketplace listings.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-[220px] flex-1 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Search title or description</span>
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") applyFilters(); }}
              placeholder="iPhone, desk, bicycle…"
              className="h-10 rounded-xl"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Status</span>
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="active">Active</option>
              <option value="rejected">Rejected</option>
              <option value="sold">Sold</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Category</span>
            <select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Sort</span>
            <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="popular">Most viewed</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Featured</span>
            <select value={featured} onChange={(event) => { setFeatured(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All</option>
              <option value="true">Featured only</option>
              <option value="false">Not featured</option>
            </select>
          </label>
          <Button className="h-10 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]" onClick={applyFilters}>Search</Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No listings match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Listing</th>
                    <th className="px-5 py-4">Seller</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((listing) => (
                    <tr key={listing._id} className="border-b last:border-0">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#00252D]">{listing.title}</p>
                        <p className="text-xs text-slate-500">{listing.location} · {listing.views} views</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">{listing.sellerName || listing.sellerId.slice(0, 8)}</td>
                      <td className="px-5 py-4 text-xs text-slate-600">{listing.categoryName || "—"}</td>
                      <td className="px-5 py-4 font-semibold">{formatMoney(listing.price)}</td>
                      <td className="px-5 py-4"><AdminStatusPill value={listing.status} /></td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(listing.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {listing.status === "pending" ? (
                            <>
                              <Button size="sm" className="h-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => void review(listing._id, "approved")}>
                                <Check className="mr-1 h-3.5 w-3.5" />Approve
                              </Button>
                              <Button size="sm" variant="outline" className="h-8 rounded-lg border-amber-200 text-amber-700" onClick={() => void review(listing._id, "rejected")}>
                                <X className="mr-1 h-3.5 w-3.5" />Reject
                              </Button>
                            </>
                          ) : null}
                          <Button size="sm" variant="outline" className={`h-8 rounded-lg ${listing.isFeatured ? "border-amber-300 text-amber-700" : ""}`} onClick={() => void toggleFeatured(listing)}>
                            <Star className={`mr-1 h-3.5 w-3.5 ${listing.isFeatured ? "fill-amber-400" : ""}`} />
                            {listing.isFeatured ? "Unfeature" : "Feature"}
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 rounded-lg border-red-200 text-red-700 hover:bg-red-50" onClick={() => void remove(listing)}>
                            <Trash2 className="mr-1 h-3.5 w-3.5" />Remove
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{meta.total} listing{meta.total === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 rounded-lg" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
          <span>Page {meta.page} of {meta.totalPages}</span>
          <Button size="sm" variant="outline" className="h-8 rounded-lg" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );
}
