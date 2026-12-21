"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ShoppingBag, Truck } from "lucide-react";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dashboardApi, formatDate, formatMoney, type Order } from "@/lib/dashboard-api";

export default function SellerSalesPage() {
  const { user, isPending, isApprovedSeller } = useSellerAccess("/dashboard/seller/sales");
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isApprovedSeller) return;
    let cancelled = false;
    dashboardApi
      .sellerSales()
      .then((data) => {
        if (!cancelled) setOrders(data.orders);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load sales.");
      });
    return () => {
      cancelled = true;
    };
  }, [isApprovedSeller]);

  async function update(order: Order, action: "ship" | "deliver") {
    setBusyId(order._id);
    setError(null);
    setMessage(null);
    try {
      const data = action === "ship"
        ? await dashboardApi.markShipped(order._id)
        : await dashboardApi.markDelivered(order._id);
      setOrders((prev) => prev.map((item) => (item._id === order._id ? data.order : item)));
      setMessage(action === "ship" ? "Order marked as shipped." : "Order marked as delivered.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the order.");
    } finally {
      setBusyId(null);
    }
  }

  if (isPending || !user) return <p className="text-sm text-slate-500">Loading your sales...</p>;
  if (!isApprovedSeller) return <p className="text-sm text-slate-500">Seller approval is required to view sales.</p>;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
          MY SALES
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Orders received<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Fulfil confirmed orders and keep buyers updated.</p>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}

      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#9CC4CE]" />
              <p className="mt-4 text-sm font-semibold text-[#24434C]">No sales yet</p>
              <p className="mt-1 text-xs text-slate-500">Orders for your listings will show here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-[#E6F0F3] bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Order</th>
                    <th className="px-5 py-4 font-bold">Listing</th>
                    <th className="px-5 py-4 font-bold">Buyer</th>
                    <th className="px-5 py-4 font-bold">Amount</th>
                    <th className="px-5 py-4 font-bold">Payment</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id} className="border-b border-[#EFF5F7] last:border-0 hover:bg-[#FAFCFD]">
                      <td className="px-5 py-4 font-mono text-xs text-[#0E7C99]">#{order._id.slice(-8)}</td>
                      <td className="px-5 py-4">
                        <p className="max-w-48 truncate font-semibold text-[#00252D]">{order.listingTitle}</p>
                        <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        <p className="font-medium text-[#00252D]">{order.buyerName || "Buyer"}</p>
                        <p className="truncate max-w-[180px]">{order.buyerEmail || order.buyerId}</p>
                      </td>
                      <td className="px-5 py-4 font-bold">{formatMoney(order.amount)}</td>
                      <td className="px-5 py-4"><StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} /></td>
                      <td className="px-5 py-4"><StatusBadge value={order.status} tone={orderStatusTone(order.status)} /></td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          {order.status === "confirmed" && order.paymentStatus === "paid" && (
                            <Button size="sm" onClick={() => void update(order, "ship")} disabled={busyId === order._id} className="h-8 bg-[#149BB5] text-white hover:bg-[#0E7C99]">
                              <Truck className="mr-1 h-3.5 w-3.5" /> Ship
                            </Button>
                          )}
                          {order.status === "shipped" && (
                            <Button size="sm" onClick={() => void update(order, "deliver")} disabled={busyId === order._id} className="h-8 bg-[#002F39] text-white hover:bg-[#004653]">
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Deliver
                            </Button>
                          )}
                          {order.status !== "confirmed" && order.status !== "shipped" && (
                            <span className="text-xs text-slate-400">—</span>
                          )}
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
    </div>
  );
}
