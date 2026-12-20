"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminApi, formatDate, formatMoney, type Listing } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminListingsPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); adminApi.listings().then((d) => setItems(d.data)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); };
  useEffect(load, []);
  const review = async (id: string, status: "approved" | "rejected") => { try { await adminApi.reviewListing(id, { status }); toast.success(`Listing ${status}.`); load(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };
  const del = async (id: string) => { if (!confirm("Delete this listing?")) return; try { await adminApi.deleteListing(id); toast.success("Listing deleted."); load(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Listings<span className="text-[#45C7DF]">.</span></h1><p className="mt-2 text-sm text-slate-500">Moderate, approve, reject, or remove marketplace listings.</p></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Listing</th><th className="px-5 py-4">Seller</th><th className="px-5 py-4">Price</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4">Actions</th></tr></thead>
          <tbody>{items.map((l) => (
            <tr key={l._id} className="border-b last:border-0">
              <td className="px-5 py-4"><p className="font-semibold text-[#00252D]">{l.title}</p><p className="text-xs text-slate-500">{l.location}</p></td>
              <td className="px-5 py-4 text-xs text-slate-600">{l.sellerName || l.sellerId}</td>
              <td className="px-5 py-4 font-semibold">{formatMoney(l.price)}</td>
              <td className="px-5 py-4 capitalize">{l.status}</td>
              <td className="px-5 py-4 text-xs text-slate-500">{formatDate(l.createdAt)}</td>
              <td className="px-5 py-4"><div className="flex flex-wrap gap-2">{l.status === "pending" && (<><Button size="sm" onClick={() => void review(l._id, "approved")} className="h-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"><Check className="mr-1 h-3.5 w-3.5" />Approve</Button><Button size="sm" variant="outline" onClick={() => void review(l._id, "rejected")} className="h-8 rounded-lg border-amber-200 text-amber-700"><X className="mr-1 h-3.5 w-3.5" />Reject</Button></>)}<Button size="sm" variant="outline" onClick={() => void del(l._id)} className="h-8 rounded-lg border-red-200 text-red-700 hover:bg-red-50"><Trash2 className="mr-1 h-3.5 w-3.5" />Delete</Button></div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
