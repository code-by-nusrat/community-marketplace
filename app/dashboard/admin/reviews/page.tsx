"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminApi, formatDate, type Review } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); adminApi.reviews().then((d) => setItems(d.reviews)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); };
  useEffect(load, []);
  const del = async (id: string) => { if (!confirm("Delete this review?")) return; try { await adminApi.deleteReview(id); toast.success("Review deleted."); load(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Reviews<span className="text-[#45C7DF]">.</span></h1></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : items.length === 0 ? <p className="p-6 text-sm text-slate-500">No reviews found.</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Listing</th><th className="px-5 py-4">Reviewer</th><th className="px-5 py-4">Rating</th><th className="px-5 py-4">Comment</th><th className="px-5 py-4">Date</th><th className="px-5 py-4">Action</th></tr></thead>
          <tbody>{items.map((r) => (
            <tr key={r._id} className="border-b last:border-0">
              <td className="px-5 py-4 font-medium text-[#00252D]">{r.listingTitle || r.listingId}</td>
              <td className="px-5 py-4 text-slate-600">{r.reviewerName || r.reviewerId}</td>
              <td className="px-5 py-4">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</td>
              <td className="px-5 py-4 max-w-sm text-slate-600">{r.comment}</td>
              <td className="px-5 py-4 text-xs text-slate-500">{formatDate(r.createdAt)}</td>
              <td className="px-5 py-4"><Button size="sm" variant="outline" className="h-8 rounded-lg border-red-200 text-red-700" onClick={() => void del(r._id)}><Trash2 className="mr-1 h-3.5 w-3.5" />Delete</Button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
