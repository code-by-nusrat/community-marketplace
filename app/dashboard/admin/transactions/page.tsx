"use client";

import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { adminApi, formatDate, formatMoney, type Payment } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { adminApi.transactions().then((d) => setItems(d.payments)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Transactions<span className="text-[#45C7DF]">.</span></h1></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : items.length === 0 ? <p className="p-6 text-sm text-slate-500">No transactions found.</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Transaction</th><th className="px-5 py-4">Order</th><th className="px-5 py-4">Buyer</th><th className="px-5 py-4">Amount</th><th className="px-5 py-4">Method</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Date</th></tr></thead>
          <tbody>{items.map((p) => (
            <tr key={p._id} className="border-b last:border-0">
              <td className="px-5 py-4 font-mono text-xs text-slate-700">{p.transactionId}</td>
              <td className="px-5 py-4 font-mono text-xs text-slate-500">{p.orderId.slice(-8).toUpperCase()}</td>
              <td className="px-5 py-4 text-slate-600">{p.buyerName || p.buyerId || "—"}</td>
              <td className="px-5 py-4 font-semibold">{formatMoney(p.amount)}</td>
              <td className="px-5 py-4 capitalize">{p.method}</td>
              <td className="px-5 py-4 capitalize">{p.status}</td>
              <td className="px-5 py-4 text-xs text-slate-500">{formatDate(p.createdAt)}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
