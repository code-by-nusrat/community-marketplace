"use client";

import { useEffect, useMemo, useState } from "react";

import { AdminStatusPill } from "@/components/admin/detail-panel";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type Payment,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");

  useEffect(() => {
    adminApi.transactions()
      .then((data) => setItems(data.payments))
      .catch((error) => toast.error(error instanceof Error ? error.message : "Failed to load transactions."))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const paid = items.filter((payment) => payment.status === "paid");
    return {
      revenue: paid.reduce((sum, payment) => sum + payment.amount, 0),
      paid: paid.length,
      pending: items.filter((payment) => payment.status === "pending").length,
      refunded: items.filter((payment) => payment.status === "refunded").length,
    };
  }, [items]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((payment) => {
      if (status && payment.status !== status) return false;
      if (method && payment.method !== method) return false;
      if (!term) return true;
      return [payment.transactionId, payment.orderId, payment.buyerName, payment.sellerName, payment.buyerId, payment.sellerId]
        .some((value) => value?.toLowerCase().includes(term));
    });
  }, [items, search, status, method]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Transactions<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">All payment records and platform-wide revenue.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Platform revenue</p><p className="mt-2 text-2xl font-extrabold text-[#00252D]">{formatMoney(stats.revenue)}</p><p className="mt-1 text-xs text-slate-500">Paid payments only</p></CardContent></Card>
        <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Paid</p><p className="mt-2 text-2xl font-extrabold text-emerald-600">{stats.paid}</p><p className="mt-1 text-xs text-slate-500">Confirmed transactions</p></CardContent></Card>
        <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pending</p><p className="mt-2 text-2xl font-extrabold text-amber-600">{stats.pending}</p><p className="mt-1 text-xs text-slate-500">Awaiting confirmation</p></CardContent></Card>
        <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Refunded</p><p className="mt-2 text-2xl font-extrabold text-slate-600">{stats.refunded}</p><p className="mt-1 text-xs text-slate-500">Returned to buyers</p></CardContent></Card>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-[220px] flex-1 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Search transaction, order, buyer, or seller</span>
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Transaction or user…" className="h-10 rounded-xl" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Method</span>
            <select value={method} onChange={(event) => setMethod(event.target.value)} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All</option>
              <option value="stripe">Stripe</option>
              <option value="sslcommerz">SSLCommerz</option>
              <option value="demo">Demo</option>
            </select>
          </label>
        </CardContent>
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : visible.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No transactions match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Seller</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((payment) => (
                    <tr key={payment._id} className="border-b last:border-0">
                      <td className="px-5 py-4 font-mono text-xs text-slate-700">{payment.transactionId}</td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">#{payment.orderId.slice(-8).toUpperCase()}</td>
                      <td className="px-5 py-4 text-slate-600">{payment.buyerName || payment.buyerId || "—"}</td>
                      <td className="px-5 py-4 text-slate-600">{payment.sellerName || payment.sellerId || "—"}</td>
                      <td className="px-5 py-4 font-semibold">{formatMoney(payment.amount)}</td>
                      <td className="px-5 py-4 capitalize">{payment.method}</td>
                      <td className="px-5 py-4"><AdminStatusPill value={payment.status} /></td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(payment.createdAt)}</td>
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
