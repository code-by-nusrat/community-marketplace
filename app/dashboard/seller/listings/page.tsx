"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";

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

function listingTone(status: string) {
  if (status === "approved" || status === "active") return "emerald" as const;
  if (status === "pending") return "amber" as const;
  if (status === "rejected") return "red" as const;
  return "slate" as const;
}

export default function SellerListingsPage() {
  const { user, isPending, isApprovedSeller } = useSellerAccess("/dashboard/seller/listings");
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Listing | null>(null);
  const [busy, setBusy] = useState(false);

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
      setListings((prev) => prev.filter((item) => item._id !== toDelete._id));
      setMessage("Listing deleted.");
      setToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the listing.");
    } finally {
      setBusy(false);
    }
  }

  if (isPending || !user) {
    return <p className="text-sm text-slate-500">Loading your listings...</p>;
  }
  if (!isApprovedSeller) {
    return <p className="text-sm text-slate-500">Seller approval is required to manage listings.</p>;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            MY LISTINGS
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Your products<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">Create, edit, and track your marketplace listings.</p>
        </div>
       <Button
  nativeButton={false}
  render={<Link href="/dashboard/seller/listings/create" />}
  className="h-11 rounded-xl bg-[#002F39] px-5 text-white hover:bg-[#004653]"
>
          <Plus className="mr-2 h-4 w-4" /> Create listing
        </Button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}

      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="p-0">
          {listings.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <PackageEmpty />
              <p className="mt-4 text-sm font-semibold text-[#24434C]">No listings yet</p>
              <p className="mt-1 text-xs text-slate-500">Create your first listing to start selling.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#E6F0F3] bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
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
                  {listings.map((listing) => (
                    <tr key={listing._id} className="border-b border-[#EFF5F7] last:border-0 hover:bg-[#FAFCFD]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#E8F9FC] text-[#159BB5]">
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
                      <td className="px-5 py-4"><StatusBadge value={listing.status} tone={listingTone(listing.status)} /></td>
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
                          <Button variant="ghost" size="sm" onClick={() => setToDelete(listing)} className="h-8 text-red-600 hover:bg-red-50 hover:text-red-700">
                            <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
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

      <Dialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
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
