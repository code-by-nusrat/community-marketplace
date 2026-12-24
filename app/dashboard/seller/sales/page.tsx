"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { CheckCircle2, Mail, MapPin, ShoppingBag, Store, Truck } from "lucide-react";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { dashboardApi, formatDate, formatMoney, type Order } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type SaleOrder = Order & {
  buyerName?: string;
  buyerEmail?: string;
  shippingAddress?: string;
};

type Filter = "all" | "toShip" | "shipped" | "delivered";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "toShip", label: "To ship" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
];

const STEPS = ["Paid", "Shipped", "Delivered"];

function needsShipping(o: SaleOrder) {
  return o.paymentStatus === "paid" && !["shipped", "delivered", "cancelled", "refunded"].includes(o.status);
}

function matches(o: SaleOrder, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "toShip") return needsShipping(o);
  return o.status === filter;
}

/* The parcel's road: a truck drives to the current stop. */
function Route({ order }: { order: SaleOrder }) {
  const reduce = useReducedMotion();
  if (order.paymentStatus !== "paid" || order.status === "cancelled" || order.status === "refunded") return null;
  const step = order.status === "delivered" ? 2 : order.status === "shipped" ? 1 : 0;

  return (
    <div className="md:col-span-3" role="img" aria-label={`Progress: ${STEPS[step]}`}>
      <div className="relative mx-4 h-8">
        <span aria-hidden className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-[#E6F3F6]" />
        <motion.span
          aria-hidden
          className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full bg-linear-to-r from-[#48CAE4] to-emerald-400"
          initial={reduce ? false : { width: 0 }}
          animate={{ width: `${step * 50}%` }}
          transition={{ duration: 1, ease: "easeInOut" }}
        />
        <motion.span
          aria-hidden
          className="absolute top-0 grid size-8 -translate-x-1/2 place-items-center rounded-full bg-white text-[#0096C7] shadow ring-2 ring-[#48CAE4]"
          initial={reduce ? false : { left: "0%" }}
          animate={{ left: `${step * 50}%` }}
          transition={{ duration: 1, ease: "easeInOut" }}
        >
          <Truck className="size-4" />
        </motion.span>
      </div>
      <div aria-hidden className="mt-1 flex justify-between text-[11px] font-bold">
        {STEPS.map((label, i) => (
          <span key={label} className={i <= step ? "text-[#087F98]" : "text-slate-400"}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export default function MySalesPage() {
  const reduce = useReducedMotion();
  const { user, isPending, isApprovedSeller } = useSellerAccess("/dashboard/seller/sales");
  const [orders, setOrders] = useState<SaleOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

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
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isApprovedSeller]);

  async function updateOrder(order: SaleOrder, action: "shipped" | "delivered") {
    setBusyId(order._id);
    setError(null);
    try {
      const data =
        action === "shipped"
          ? await dashboardApi.markShipped(order._id)
          : await dashboardApi.markDelivered(order._id);
      // keep user details if the update response leaves them out
      setOrders((prev) => prev.map((item) => (item._id === order._id ? { ...item, ...data.order } : item)));
      toast.success(`Order marked as ${action}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not update the order.";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  }

  if (isPending || !user) {
    return <p className="text-sm text-slate-500">Loading your sales...</p>;
  }

  if (!isApprovedSeller) {
    return (
      <div className="mx-auto max-w-3xl py-14 text-center">
        <Store className="mx-auto h-12 w-12 text-[#45C7DF]" />
        <h1 className="mt-5 text-2xl font-extrabold text-[#00252D]">Seller access required</h1>
        <p className="mt-2 text-sm text-slate-500">Your sales appear here once your seller account is approved.</p>
        <Link href="/dashboard/user/become-seller" className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#002F39] px-6 text-sm font-medium text-white hover:bg-[#004653]">
          Check seller status
        </Link>
      </div>
    );
  }

  const toShip = orders.filter(needsShipping).length;
  const visible = orders.filter((o) => matches(o, filter));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 ring-1 ring-[#D7EEF4] md:p-8">
        {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25", "top-4 left-1/2 size-40 bg-amber-300/30"].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}>
            <p className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">SELLER WORKSPACE</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              My{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">sales</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">Orders received for your listings.</p>
          </motion.div>
          {!loading && !error && (
            <div className="flex gap-3">
              {[
                { label: "orders", value: orders.length, tone: "from-[#48CAE4] to-[#B8EEF8]" },
                { label: "to ship", value: toShip, tone: "from-amber-300 to-amber-100" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={reduce ? false : { opacity: 0, y: -30, rotate: 8 }}
                  animate={{ opacity: 1, y: 0, rotate: i ? 3 : -3 }}
                  transition={{ type: "spring", stiffness: 140, damping: 12, delay: 0.15 * i }}
                  className={`relative min-w-28 rounded-3xl rounded-tr-none bg-linear-to-br px-6 pt-4 pb-3 text-[#00252D] shadow-lg ${stat.tone}`}
                >
                  <span aria-hidden className="absolute top-2.5 right-2.5 size-2.5 rounded-full bg-white" />
                  <p className="text-3xl font-black tabular-nums">{stat.value}</p>
                  <p className="text-xs font-bold text-[#00404F]">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {!loading && orders.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter sales">
          {FILTERS.map((option) => {
            const selected = filter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(option.id)}
                className={`relative cursor-pointer rounded-full px-5 py-2 text-sm font-bold transition-colors ${selected ? "text-white" : "bg-white text-slate-600 ring-1 ring-[#D7EEF4] hover:text-[#087F98]"}`}
              >
                {selected && (
                  <motion.span layoutId="sales-filter" className="absolute inset-0 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] shadow-md shadow-[#48CAE4]/40" />
                )}
                <span className="relative">
                  {option.label} ({orders.filter((o) => matches(o, option.id)).length})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" className="py-12 text-center">
          <div aria-hidden className="relative mx-auto h-14 w-64 overflow-hidden border-b-4 border-dashed border-[#B9E8F0]">
            <motion.div className="absolute bottom-1 left-0 text-[#0096C7]" animate={reduce ? undefined : { x: [-48, 256] }} transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}>
              <Truck className="size-10" />
            </motion.div>
          </div>
          <p className="mt-3 text-sm text-slate-500">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        !error && (
          <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-12 text-center">
            <ShoppingBag className="mx-auto h-8 w-8 text-[#9CC4CE]" />
            <p className="mt-3 text-sm font-medium text-[#24434C]">No sales yet</p>
            <p className="mt-1 text-xs text-slate-500">Orders for your listings will appear here.</p>
          </div>
        )
      ) : (
        <ol className="space-y-4">
          {visible.length === 0 && (
            <li className="rounded-3xl border border-dashed border-[#BFE3EC] bg-white px-4 py-10 text-center text-sm text-slate-500">
              No orders in this view.
            </li>
          )}
          {visible.map((order, index) => {
            const canShip = needsShipping(order);
            return (
              <motion.li
                key={order._id}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index, 8) * 0.07, duration: 0.4, ease: "easeOut" }}
                whileHover={reduce ? undefined : { y: -4 }}
                className="relative grid gap-4 overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white py-5 pr-5 pl-7 shadow-sm transition-shadow hover:shadow-lg md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center"
              >
                <span aria-hidden className={`absolute inset-y-0 left-0 w-2 bg-linear-to-b ${order.status === "delivered" ? "from-emerald-400 to-teal-300" : canShip ? "from-amber-400 to-orange-300" : "from-[#48CAE4] to-violet-300"}`} />
                <div className="min-w-0">
                  <span className="rounded-lg bg-[#E0F6FB] px-2.5 py-1 font-mono text-xs font-bold text-[#087F98]">
                    #{order._id.slice(-8)}
                  </span>
                  <p className="mt-2 truncate font-bold text-[#00252D]">{order.listingTitle}</p>
                  <p className="text-lg font-black tabular-nums text-[#0E7C99]">{formatMoney(order.amount)}</p>
                  <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="min-w-0 text-sm break-words">
                  <p className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">User</p>
                  <p className="font-semibold text-[#00252D]">{order.buyerName ?? "User"}</p>
                  {order.buyerEmail && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Mail className="size-3.5 shrink-0 text-[#0096C7]" aria-hidden /> {order.buyerEmail}
                    </p>
                  )}
                  {order.shippingAddress && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="size-3.5 shrink-0 text-rose-500" aria-hidden /> {order.shippingAddress}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-3 md:items-end">
                  <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                    <span>Payment <StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} /></span>
                    <span>Order <StatusBadge value={order.status} tone={orderStatusTone(order.status)} /></span>
                  </div>
                  {canShip && (
                    <Button size="sm" disabled={busyId === order._id} onClick={() => void updateOrder(order, "shipped")} className="h-9 rounded-xl bg-linear-to-r from-orange-500 to-rose-400 text-white hover:brightness-110">
                      <Truck className="mr-1 h-4 w-4" /> Mark shipped
                    </Button>
                  )}
                  {order.status === "shipped" && (
                    <Button size="sm" disabled={busyId === order._id} onClick={() => void updateOrder(order, "delivered")} className="h-9 rounded-xl bg-linear-to-r from-emerald-600 to-teal-400 text-white hover:brightness-110">
                      <CheckCircle2 className="mr-1 h-4 w-4" /> Mark delivered
                    </Button>
                  )}
                </div>
                <Route order={order} />
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}