"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, RotateCcw } from "lucide-react";

import {
  AdminDetailGrid,
  AdminDetailPanel,
  AdminDetailSection,
  AdminStatusPill,
} from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type Order,
  type PaginationMeta,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const initialMeta: PaginationMeta = { total: 0, page: 1, limit: 20, totalPages: 1 };

type Applied = { search: string; status: string; paymentStatus: string; from: string; to: string };

export default function AdminOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(initialMeta);
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState<Applied>({ search: "", status: "", paymentStatus: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Order | null>(null);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          setLoading(true);
          try {
            const data = await adminApi.orders({
              search: applied.search || undefined,
              status: applied.status || undefined,
              paymentStatus: applied.paymentStatus || undefined,
              from: applied.from || undefined,
              to: applied.to || undefined,
              page,
              limit: 20,
            });
            setItems(data.orders);
            setMeta(data.meta);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load orders.");
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [applied, page],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const apply = () => {
    setPage(1);
    setApplied({ search: searchInput.trim(), status, paymentStatus, from, to });
  };

  const refund = async (order: Order) => {
    if (!confirm(`Refund order #${order._id.slice(-8).toUpperCase()} for ${formatMoney(order.amount)}?`)) return;
    try {
      await adminApi.refundOrder(order._id);
      toast.success("Order refunded.");
      setDetail(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to refund order.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Orders<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Search by order ID, user, or listing. Filter by lifecycle, payment, and date.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-[220px] flex-1 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Order ID, user, or listing</span>
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") apply(); }}
              placeholder="Order id, buyer name/email, listing…"
              className="h-10 rounded-xl"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Order status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Payment</span>
            <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">From</span>
            <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="h-10 rounded-xl" />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">To</span>
            <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="h-10 rounded-xl" />
          </label>
          <Button className="h-10 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]" onClick={apply}>Search</Button>
        </CardContent>
      </Card>

      {detail ? (
        <AdminDetailPanel
          title={`Order #${detail._id.slice(-8).toUpperCase()}`}
          description={detail.listingTitle}
          onClose={() => setDetail(null)}
        >
          <AdminDetailGrid
            items={[
              { label: "Buyer", value: detail.buyerName || detail.buyerId },
              { label: "Seller", value: detail.sellerName || detail.sellerId },
              { label: "Amount", value: formatMoney(detail.amount) },
              { label: "Payment", value: <AdminStatusPill value={detail.paymentStatus} /> },
              { label: "Status", value: <AdminStatusPill value={detail.status} /> },
              { label: "Shipping address", value: detail.shippingAddress },
              { label: "Placed", value: formatDate(detail.createdAt) },
              { label: "Last updated", value: formatDate(detail.updatedAt) },
            ]}
          />
          <AdminDetailSection title="Timeline">
            <ol className="space-y-3">
              {detail.timeline.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0E7C99]" />
                  <div>
                    <p className="text-sm font-semibold capitalize text-[#00252D]">{entry.status}</p>
                    {entry.note ? <p className="text-xs text-slate-500">{entry.note}</p> : null}
                    <p className="text-xs text-slate-400">{formatDate(entry.at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </AdminDetailSection>
          {detail.paymentStatus === "paid" && detail.status !== "refunded" ? (
            <Button variant="outline" className="rounded-xl border-amber-200 text-amber-700" onClick={() => void refund(detail)}>
              <RotateCcw className="mr-2 h-4 w-4" />Issue refund
            </Button>
          ) : null}
        </AdminDetailPanel>
      ) : null}

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No orders match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Listing</th>
                    <th className="px-5 py-4">Buyer / Seller</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((order) => (
                    <tr key={order._id} className="border-b last:border-0">
                      <td className="px-5 py-4 font-mono text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                      <td className="px-5 py-4">{order.listingTitle}</td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        <p>Buyer: {order.buyerName || `${order.buyerId.slice(0, 8)}...`}</p>
                        <p>Seller: {order.sellerName || `${order.sellerId.slice(0, 8)}...`}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold">{formatMoney(order.amount)}</td>
                      <td className="px-5 py-4"><AdminStatusPill value={order.paymentStatus} /></td>
                      <td className="px-5 py-4"><AdminStatusPill value={order.status} /></td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => setDetail(order)}>
                            <Eye className="mr-1 h-3.5 w-3.5" />Details
                          </Button>
                          {order.paymentStatus === "paid" && order.status !== "refunded" ? (
                            <Button size="sm" variant="outline" className="h-8 rounded-lg border-amber-200 text-amber-700" onClick={() => void refund(order)}>
                              <RotateCcw className="mr-1 h-3.5 w-3.5" />Refund
                            </Button>
                          ) : null}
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
        <span>{meta.total} order{meta.total === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 rounded-lg" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
          <span>Page {meta.page} of {meta.totalPages}</span>
          <Button size="sm" variant="outline" className="h-8 rounded-lg" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );
}
