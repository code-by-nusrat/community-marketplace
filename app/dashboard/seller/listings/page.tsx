"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatDate,
  formatMoney,
  sellerApi,
  type Listing,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

function listingTone(status: string) {
  if (status === "approved" || status === "active") return "emerald" as const;
  if (status === "pending") return "amber" as const;
  if (status === "rejected") return "red" as const;
  return "slate" as const;
}

type Filter = "all" | "live" | "pending" | "rejected" | "sold";

const FILTERS: { id: Filter; label: string; tone: string }[] = [
  { id: "all", label: "All", tone: "from-[#DDF6FB] to-white border-[#B9E8F0]" },
  { id: "live", label: "Live", tone: "from-emerald-100 to-white border-emerald-200" },
  { id: "pending", label: "Pending", tone: "from-amber-100 to-white border-amber-200" },
  { id: "rejected", label: "Rejected", tone: "from-rose-100 to-white border-rose-200" },
  { id: "sold", label: "Sold", tone: "from-violet-100 to-white border-violet-200" },
];

function inFilter(status: string, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "live") return status === "approved" || status === "active";
  return status === filter;
}

export default function SellerListingsPage() {
  const { user, isPending, isApprovedSeller } = useSellerAccess("/dashboard/seller/listings");
  const [listings, setListings] = useState<Listing[] | null>(null); // null = still loading
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Listing | null>(null);
  const [busy, setBusy] = useState(false);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!isApprovedSeller) return;
    let cancelled = false;
    sellerApi
      .myListings()
      .then((data) => {
        if (!cancelled) setListings(data.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your listings.");
      });
    return () => {
      cancelled = true;
    };
  }, [isApprovedSeller]);

  async function handleDelete() {
    if (!toDelete) return;
    setBusy(true);
    setError(null);
    try {
      await sellerApi.deleteListing(toDelete._id);
      setListings((prev) => prev && prev.filter((item) => item._id !== toDelete._id));
      setMessage("Listing deleted.");
      setToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the listing.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePromote(listing: Listing) {
    setPromotingId(listing._id);
    setError(null);
    try {
      const { data, message } = await sellerApi.promoteListing(listing._id, !listing.isFeatured);
      setListings((prev) => prev?.map((item) => (item._id === listing._id ? data : item)) ?? null);
      setMessage(message);
      toast.success(message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not update featured status.";
      setError(msg);
      toast.error(msg);
    } finally {
      setPromotingId(null);
    }
  }

  if (isPending || !user) {
    return <p className="text-sm text-slate-500">Loading your listings...</p>;
  }
  if (!isApprovedSeller) {
    return <p className="text-sm text-slate-500">Seller approval is required to manage listings.</p>;
  }

  const visible = (listings ?? []).filter((item) => inFilter(item.status, filter));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 ring-1 ring-[#D7EEF4] md:p-8">
        {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25"].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}>
            <p className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">MY LISTINGS</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Your{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">products</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">Create, edit, and track your marketplace listings.</p>
          </motion.div>
          <motion.div whileHover={reduce ? undefined : { scale: 1.06, rotate: -2 }}>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/seller/listings/create" />}
              className="h-12 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white shadow-lg shadow-[#48CAE4]/40 hover:brightness-110"
            >
              <Plus className="mr-2 h-4 w-4" /> Create listing
            </Button>
          </motion.div>
        </div>
      </section>

      {listings !== null && listings.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5" role="group" aria-label="Filter listings by status">
          {FILTERS.map(({ id, label, tone }, i) => (
            <motion.button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={reduce ? undefined : { y: -5 }}
              transition={{ delay: i * 0.06 }}
              className={`cursor-pointer rounded-3xl rounded-tr-none border bg-linear-to-br p-4 text-left shadow-sm ${tone} ${filter === id ? "ring-2 ring-[#0096C7]" : ""}`}
            >
              <span className="block text-3xl font-black text-[#00252D] tabular-nums">
                {listings.filter((item) => inFilter(item.status, id)).length}
              </span>
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">{label}</span>
            </motion.button>
          ))}
        </div>
      )}

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}

      <Card className="overflow-hidden rounded-3xl border-[#D7EEF4] border-t-4 border-t-[#48CAE4] bg-white shadow-md">
        <CardContent className="p-0">
          {listings === null ? (
            <p className="px-6 py-16 text-center text-sm text-slate-500">
              {error ? "Your listings could not be loaded. Refresh to try again." : "Loading your listings..."}
            </p>
          ) : listings.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <PackageEmpty />
              <p className="mt-4 text-sm font-semibold text-[#24434C]">No listings yet</p>
              <p className="mt-1 text-xs text-slate-500">Create your first listing to start selling.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#E6F0F3] bg-linear-to-r from-[#EAF9FC] via-violet-50 to-amber-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Listing</th>
                    <th className="px-5 py-4 font-bold">Price</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Views</th>
                    <th className="px-5 py-4 font-bold">Created</th>
                    <th className="px-5 py-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">No listings in this view.</td>
                    </tr>
                  )}
                  {visible.map((listing, i) => (
                    <motion.tr
                      key={listing._id}
                      initial={reduce ? false : { opacity: 0, x: -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(i, 8) * 0.06 }}
                      className="border-b border-[#EFF5F7] transition-colors last:border-0 hover:bg-[#F2FBFD]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl rounded-tr-none bg-[#E8F9FC] text-[#159BB5]">
                            {listing.images[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={listing.images[0]} alt="" className="size-full object-cover" />
                            ) : (
                              <span className="text-lg font-bold">{listing.title.charAt(0)}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-56 truncate font-semibold text-[#00252D]">{listing.title}</p>
                            <p className="text-xs text-slate-400">{listing.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-bold text-[#00252D]">{formatMoney(listing.price)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge value={listing.status} tone={listingTone(listing.status)} />
                          {listing.isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                              <Sparkles className="h-3 w-3" /> Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{listing.views}</td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(listing.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
  nativeButton={false}
  render={<Link href={`/listings/${listing._id}`} />}
  variant="outline"
  size="sm"
  className="h-8 border-[#B9E8F0] text-[#087F98]"
>
                            <Eye className="mr-1 h-3.5 w-3.5" /> View
                          </Button>
                          <Button
  nativeButton={false}
  render={<Link href={`/dashboard/seller/listings/${listing._id}/edit`} />}
  variant="outline"
  size="sm"
  className="h-8 border-[#B9E8F0] text-[#087F98]"
>
  <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
</Button>
                          {(listing.status === "approved" || listing.status === "active") && (
                            <Button
                              size="sm"
                              onClick={() => void handlePromote(listing)}
                              disabled={promotingId === listing._id}
                              className={`h-8 ${
                                listing.isFeatured
                                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                  : "bg-[#FFF4DD] text-[#B45309] hover:bg-[#FDE6B0]"
                              }`}
                            >
                              <Sparkles className="mr-1 h-3.5 w-3.5" />
                              {promotingId === listing._id
                                ? "Updating..."
                                : listing.isFeatured ? "Unfeature" : "Promote"}
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setToDelete(listing)} className="h-8 text-red-600 hover:bg-red-50 hover:text-red-700">
                            <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent className="rounded-3xl text-center">
          <motion.span
            aria-hidden
            className="mx-auto grid size-16 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br from-rose-500 to-orange-400 text-white shadow-lg"
            animate={reduce ? undefined : { rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6 }}
          >
            <Trash2 className="h-7 w-7" />
          </motion.span>
          <DialogHeader>
            <DialogTitle>Delete this listing?</DialogTitle>
            <DialogDescription>
              “{toDelete?.title}” will be removed. Listings with existing orders cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setToDelete(null)}>Cancel</Button>
            <Button onClick={() => void handleDelete()} disabled={busy} className="bg-red-600 text-white hover:bg-red-700">
              {busy ? "Deleting..." : "Delete listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PackageEmpty() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="mx-auto h-10 w-10 text-[#9CC4CE]">
      <path d="m3 7 9-4 9 4-9 4-9-4Z" />
      <path d="M3 7v10l9 4 9-4V7" />
      <path d="M12 11v10" />
    </svg>
  );
}