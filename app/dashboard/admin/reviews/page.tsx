"use client";

import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminApi, formatDate, type Review } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("");

  const load = () =>
    new Promise<void>((resolve) => {
      queueMicrotask(async () => {
        setLoading(true);
        try {
          const data = await adminApi.reviews();
          setItems(data.reviews);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Failed to load reviews.");
        } finally {
          setLoading(false);
          resolve();
        }
      });
    });

  useEffect(() => {
    void load();
  }, []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((review) => {
      if (rating && review.rating !== Number(rating)) return false;
      if (!term) return true;
      return [review.reviewerName, review.listingTitle, review.comment, review.reviewerId]
        .some((value) => value?.toLowerCase().includes(term));
    });
  }, [items, search, rating]);

  const del = async (review: Review) => {
    if (!confirm("Remove this review?")) return;
    try {
      await adminApi.deleteReview(review._id);
      toast.success("Review removed.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove review.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Reviews<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Monitor community feedback and remove abusive or fraudulent reviews.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-[240px] flex-1 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Search reviewer, listing, or comment</span>
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reviews…" className="h-10 rounded-xl" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Rating</span>
            <select value={rating} onChange={(event) => setRating(event.target.value)} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
            </select>
          </label>
        </CardContent>
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : visible.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No reviews match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Listing</th>
                    <th className="px-5 py-4">Reviewer</th>
                    <th className="px-5 py-4">Rating</th>
                    <th className="px-5 py-4">Comment</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((review) => (
                    <tr key={review._id} className="border-b last:border-0">
                      <td className="px-5 py-4 font-medium text-[#00252D]">{review.listingTitle || review.listingId}</td>
                      <td className="px-5 py-4 text-slate-600">{review.reviewerName || review.reviewerId}</td>
                      <td className="px-5 py-4 whitespace-nowrap text-amber-500">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</td>
                      <td className="px-5 py-4 max-w-sm text-slate-600">{review.comment}</td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(review.createdAt)}</td>
                      <td className="px-5 py-4">
                        <Button size="sm" variant="outline" className="h-8 rounded-lg border-red-200 text-red-700" onClick={() => void del(review)}>
                          <Trash2 className="mr-1 h-3.5 w-3.5" />Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
