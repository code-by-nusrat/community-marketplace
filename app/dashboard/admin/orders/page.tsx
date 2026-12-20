"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { adminApi, formatDate, formatMoney, type Order } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); adminApi.orders({ limit: "100" }).then((d) => setItems(d.orders)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); };
  useEffect(load, []);
  const refund = async (id: string) => { if (!confirm("Refund this order?")) return; try { await adminApi.refundOrder(id); toast.success("Order refunded."); load(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Orders<span className="text-[#45C7DF]">.</span></h1></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Order</th><th className="px-5 py-4">Listing</th><th className="px-5 py-4">Buyer/Seller</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Payment</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Date</th><th className="px-5 py-4">Action</th></tr></thead>
          <tbody>{items.map((o) => (
            <tr key={o._id} className="border-b last:border-0">
              <td className="px-5 py-4 font-mono text-xs">#{o._id.slice(-8).toUpperCase()}</td>
              <td className="px-5 py-4">{o.listingTitle}</td>
              <td className="px-5 py-4 text-xs text-slate-500"><p>Buyer: {o.buyerId.slice(0, 8)}...</p><p>Seller: {o.sellerName || `${o.sellerId.slice(0, 8)}...`}</p></td>
              <td className="px-5 py-4 font-semibold">{formatMoney(o.amount)}</td>
              <td className="px-5 py-4 capitalize">{o.paymentStatus}</td>
              <td className="px-5 py-4 capitalize">{o.status}</td>
              <td className="px-5 py-4 text-xs text-slate-500">{formatDate(o.createdAt)}</td>
              <td className="px-5 py-4">{o.paymentStatus === "paid" && o.status !== "refunded" && <Button size="sm" variant="outline" className="h-8 rounded-lg border-amber-200 text-amber-700" onClick={() => void refund(o._id)}>Refund</Button>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
