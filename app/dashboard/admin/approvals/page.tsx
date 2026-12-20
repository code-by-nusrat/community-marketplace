"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminApi, formatDate, type SellerApplication } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminApprovalsPage() {
  const [items, setItems] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    new Promise<void>((resolve) => {
      queueMicrotask(async () => {
        setLoading(true);
        try {
          const data = await adminApi.applications();
          setItems(data.applications);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Failed to load.");
        } finally {
          setLoading(false);
          resolve();
        }
      });
    });

  useEffect(() => {
    void load();
  }, []);

  const act = async (id: string, decision: "approved" | "rejected") => {
    try {
      await adminApi.reviewApplication(id, { decision });
      toast.success(`Application ${decision}.`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Seller approvals<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Review seller applications and approve or reject them.</p>
      </div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">
        {loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : items.length === 0 ? <p className="p-6 text-sm text-slate-500">No seller applications found.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Business</th><th className="px-5 py-4">Applicant</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Applied</th><th className="px-5 py-4">Actions</th></tr></thead>
            <tbody>{items.map((a) => (
              <tr key={a._id} className="border-b last:border-0">
                <td className="px-5 py-4"><p className="font-semibold text-[#00252D]">{a.businessName}</p><p className="mt-1 max-w-xs truncate text-xs text-slate-500">{a.description}</p></td>
                <td className="px-5 py-4 text-xs text-slate-600"><p className="font-mono">{a.userId.slice(0, 10)}...</p><p className="truncate max-w-[220px]">{a.documentUrl}</p></td>
                <td className="px-5 py-4 capitalize">{a.status}</td>
                <td className="px-5 py-4 text-xs text-slate-500">{formatDate(a.createdAt)}</td>
                <td className="px-5 py-4"><div className="flex gap-2">{a.status === "pending" && (<><Button size="sm" onClick={() => void act(a._id, "approved")} className="h-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"><Check className="mr-1 h-3.5 w-3.5" />Approve</Button><Button size="sm" variant="outline" onClick={() => void act(a._id, "rejected")} className="h-8 rounded-lg border-red-200 text-red-700 hover:bg-red-50"><X className="mr-1 h-3.5 w-3.5" />Reject</Button></>)}</div></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </CardContent></Card>
    </div>
  );
}
