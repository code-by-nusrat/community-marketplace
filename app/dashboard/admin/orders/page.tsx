"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Eye, RotateCcw, Search } from "lucide-react";

import {
  AdminDetailGrid,
  AdminDetailPanel,
  AdminDetailSection,
  AdminStatusPill,
} from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type Order,
  type PaginationMeta,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const STEPS = ["pending", "confirmed", "shipped", "delivered"];

const STATUS_PILLS = [
  { value: "", label: "All", dot: "" },
  { value: "pending", label: "Pending", dot: "bg-amber-400" },
  { value: "confirmed", label: "Confirmed", dot: "bg-sky-500" },
  { value: "shipped", label: "Shipped", dot: "bg-violet-500" },
  { value: "delivered", label: "Delivered", dot: "bg-emerald-500" },
  { value: "cancelled", label: "Cancelled", dot: "bg-red-500" },
  { value: "refunded", label: "Refunded", dot: "bg-slate-400" },
];

const PAY_PILLS = [
  { value: "", label: "Any payment" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const RAIL: Record<string, string> = {
  pending: "bg-amber-400",
  confirmed: "bg-sky-500",
  shipped: "bg-violet-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-red-500",
  refunded: "bg-slate-400",
};

function Stepper({ status }: { status: string }) {
  const index = STEPS.indexOf(status);
  if (index === -1) {
    return (
      <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${status === "cancelled" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}>
        {status}
      </span>
    );
  }
  return (
    <ol className="flex items-center" aria-label={`Order progress: ${status}`}>
      {STEPS.map((step, i) => {
        const done = i <= index;
        return (
          <li key={step} className="flex items-center" title={step}>
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 300, damping: 16 }}
              className={`grid size-5 place-items-center rounded-full text-white ${done ? "bg-emerald-500" : "bg-[#DDE8EC]"}`}
            >
              {done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
            </motion.span>
            {i < STEPS.length - 1 ? (
              <span className="h-0.5 w-5 overflow-hidden rounded bg-[#DDE8EC]">
                <motion.span
                  className="block h-full bg-emerald-500"
                  initial={{ width: 0 }}
                  animate={{ width: i < index ? "100%" : "0%" }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
                />
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

const initialMeta: PaginationMeta = { total: 0, page: 1, limit: 20, totalPages: 1 };

type Applied = { search: string; status: string; paymentStatus: string; from: string; to: string };

export default function AdminOrdersPage() {
  const reduce = useReducedMotion();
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

  const applyWith = (next: Partial<Applied>) => {
    setPage(1);
    setApplied({ search: searchInput.trim(), status, paymentStatus, from, to, ...next });
  };
  const dateInputClass = "h-10 rounded-xl border-[#D7E6EB] bg-white";

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
          </span>
          ADMIN · ORDER DESK
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Orders<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Search by order ID, user, or listing. Filter by lifecycle, payment, and date.</p>
      </motion.div>

      {/* filters, open on the page */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Order ID, user, or listing</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") apply(); }}
              placeholder="Order id, buyer name/email, listing…"
              className="h-11 rounded-xl border-[#D7E6EB] bg-white pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            From
            <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={dateInputClass} />
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            To
            <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} className={dateInputClass} />
          </label>
          <Button className="h-11 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-md shadow-[#48CAE4]/30 hover:brightness-110" onClick={apply}>
            Search
          </Button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by order status">
          {STATUS_PILLS.map((option) => {
            const selected = status === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => { setStatus(option.value); applyWith({ status: option.value }); }}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  selected ? "border-[#002F39] bg-[#002F39] text-white shadow-sm" : "border-[#D7E6EB] bg-white text-slate-600 hover:border-[#45C7DF] hover:text-[#087F98]"
                }`}
              >
                {option.dot ? <span className={`h-2 w-2 rounded-full ${option.dot}`} /> : null}
                {option.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by payment">
          {PAY_PILLS.map((option) => {
            const selected = paymentStatus === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => { setPaymentStatus(option.value); applyWith({ paymentStatus: option.value }); }}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  selected ? "bg-[#45C7DF] text-[#002F39]" : "bg-[#EAF9FC] text-[#087F98] hover:bg-[#D7F1F7]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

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

      {/* order rows with a progress stepper */}
      {loading ? (
        <div className="space-y-px" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-20 animate-pulse bg-[#EEF4F6]/70" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="border-y border-dashed border-[#D7E6EB] py-16 text-center">
          <p className="text-sm font-semibold text-[#24434C]">No orders match these filters</p>
          <p className="mt-1 text-xs text-slate-500">Try another status, payment type or date range.</p>
        </div>
      ) : (
        <ol className="border-t border-[#E0E9EC]">
          <AnimatePresence mode="popLayout" initial>
            {items.map((order, index) => (
              <motion.li
                key={order._id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, x: -28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: 60 }}
                transition={{ duration: 0.4, delay: Math.min(index, 10) * 0.045, ease: "easeOut" }}
                className="group relative grid items-center gap-x-6 gap-y-3 border-b border-[#E0E9EC] bg-linear-to-r from-transparent to-transparent py-5 pr-2 pl-6 transition-colors duration-300 hover:from-[#EAF9FC] lg:grid-cols-[110px_minmax(0,1.3fr)_minmax(0,1fr)_120px_auto_auto]"
              >
                <motion.span
                  aria-hidden
                  style={{ originY: 0 }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.5, delay: Math.min(index, 10) * 0.045 + 0.1 }}
                  className={`absolute inset-y-3 left-0 w-1.5 rounded-full ${RAIL[order.status] ?? "bg-slate-300"}`}
                />
                <span className="w-fit rounded-lg bg-[#00252D] px-2.5 py-1 font-mono text-xs font-bold text-[#7BE0F2]">
                  #{order._id.slice(-8).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#00252D] transition-transform duration-300 group-hover:translate-x-1">{order.listingTitle}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                </div>
                <div className="min-w-0 text-xs">
                  <p className="truncate text-sky-700">Buyer: {order.buyerName || `${order.buyerId.slice(0, 8)}...`}</p>
                  <p className="truncate text-violet-700">Seller: {order.sellerName || `${order.sellerId.slice(0, 8)}...`}</p>
                </div>
                <p className="bg-linear-to-r from-[#0E7C99] to-[#7C5CFA] bg-clip-text text-xl font-black tabular-nums text-transparent">
                  {formatMoney(order.amount)}
                </p>
                <div className="flex flex-col items-start gap-2">
                  <AdminStatusPill value={order.paymentStatus} />
                  <Stepper status={order.status} />
                </div>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <Button size="sm" className="h-9 rounded-full bg-[#002F39] px-4 text-white hover:bg-[#004653]" onClick={() => setDetail(order)}>
                    <Eye className="mr-1 h-3.5 w-3.5" />Details
                  </Button>
                  {order.paymentStatus === "paid" && order.status !== "refunded" ? (
                    <Button size="sm" variant="outline" className="h-9 rounded-full border-amber-200 bg-amber-50 px-4 text-amber-700 hover:bg-amber-100" onClick={() => void refund(order)}>
                      <RotateCcw className="mr-1 h-3.5 w-3.5" />Refund
                    </Button>
                  ) : null}
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <span className="font-semibold text-[#24434C]">{meta.total} order{meta.total === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-9 rounded-full px-4" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            <ChevronLeft className="mr-1 h-4 w-4" />Previous
          </Button>
          <span className="rounded-full bg-[#EAF9FC] px-3 py-1 text-xs font-bold text-[#087F98]">Page {meta.page} of {meta.totalPages}</span>
          <Button size="sm" variant="outline" className="h-9 rounded-full px-4" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next<ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}