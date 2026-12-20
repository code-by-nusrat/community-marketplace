"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search } from "lucide-react";

import { AdminStatusPill } from "@/components/admin/detail-panel";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type Payment,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const METHOD_STYLE: Record<string, { chip: string; rail: string }> = {
  stripe: { chip: "bg-violet-100 text-violet-800", rail: "bg-violet-500" },
  sslcommerz: { chip: "bg-emerald-100 text-emerald-800", rail: "bg-emerald-500" },
  demo: { chip: "bg-slate-100 text-slate-700", rail: "bg-slate-400" },
};

const STATUS_PILLS = [
  { value: "", label: "All", dot: "" },
  { value: "paid", label: "Paid", dot: "bg-emerald-500" },
  { value: "pending", label: "Pending", dot: "bg-amber-400" },
  { value: "failed", label: "Failed", dot: "bg-red-500" },
  { value: "refunded", label: "Refunded", dot: "bg-slate-400" },
];

const METHOD_PILLS = [
  { value: "", label: "Any method" },
  { value: "stripe", label: "Stripe" },
  { value: "sslcommerz", label: "SSLCommerz" },
  { value: "demo", label: "Demo" },
];

export default function AdminTransactionsPage() {
  const reduce = useReducedMotion();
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
          ADMIN · MONEY MOVEMENT
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Transactions<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">All payment records and platform-wide revenue.</p>
      </motion.div>

      {/* revenue strip */}
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#003F4D] to-[#0A7F98] p-6 text-white shadow-lg shadow-[#00252D]/15 md:p-8"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#45C7DF]/25 blur-3xl"
          animate={reduce ? undefined : { x: [0, -30, 0], y: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#7BE0F2]">PLATFORM REVENUE</p>
            <p className="mt-2 text-4xl font-black tracking-tight tabular-nums md:text-6xl">{formatMoney(stats.revenue)}</p>
            <p className="mt-2 text-sm text-white/70">Paid payments only</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: "Paid", value: stats.paid, cls: "bg-emerald-400/20 text-emerald-200" },
              { label: "Pending", value: stats.pending, cls: "bg-amber-400/20 text-amber-200" },
              { label: "Refunded", value: stats.refunded, cls: "bg-white/10 text-white/80" },
            ].map((tile, i) => (
              <motion.div
                key={tile.label}
                initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.1, type: "spring", stiffness: 260, damping: 16 }}
                className={`rounded-2xl px-3 py-4 ${tile.cls}`}
              >
                <p className="text-3xl font-black tabular-nums">{tile.value}</p>
                <p className="text-[11px] font-bold tracking-wider uppercase opacity-80">{tile.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* filters */}
      <div className="space-y-4">
        <label className="relative block">
          <span className="sr-only">Search transaction, order, buyer, or seller</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transaction, order, buyer, or seller…"
            className="h-11 rounded-xl border-[#D7E6EB] bg-white pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {STATUS_PILLS.map((option) => {
            const selected = status === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => setStatus(option.value)}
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
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by method">
          {METHOD_PILLS.map((option) => {
            const selected = method === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => setMethod(option.value)}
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

      {/* receipts */}
      {loading ? (
        <div className="space-y-px" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 animate-pulse bg-[#EEF4F6]/70" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="border-y border-dashed border-[#D7E6EB] py-16 text-center">
          <p className="text-sm font-semibold text-[#24434C]">No transactions match these filters</p>
          <p className="mt-1 text-xs text-slate-500">Try another status, method or search word.</p>
        </div>
      ) : (
        <ol className="border-t border-[#E0E9EC]">
          <AnimatePresence mode="popLayout" initial>
            {visible.map((payment, index) => {
              const style = METHOD_STYLE[payment.method] ?? METHOD_STYLE.demo;
              return (
                <motion.li
                  key={payment._id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: 40 }}
                  transition={{ duration: 0.35, delay: Math.min(index, 12) * 0.03, ease: "easeOut" }}
                  className="group relative grid items-center gap-x-6 gap-y-2 border-b border-dashed border-[#D7E6EB] bg-linear-to-r from-transparent to-transparent py-4 pr-2 pl-6 transition-colors duration-300 hover:from-[#F3F0FF] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_120px_auto_auto]"
                >
                  <span aria-hidden className={`absolute inset-y-3 left-0 w-1.5 rounded-full ${style.rail}`} />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-bold text-[#00252D] transition-transform duration-300 group-hover:translate-x-1">{payment.transactionId}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">Order #{payment.orderId.slice(-8).toUpperCase()}</p>
                  </div>
                  <p className="truncate text-sm text-sky-700">{payment.buyerName || payment.buyerId || "—"}</p>
                  <p className="truncate text-sm text-violet-700">{payment.sellerName || payment.sellerId || "—"}</p>
                  <p className="text-lg font-black tabular-nums text-[#00252D]">{formatMoney(payment.amount)}</p>
                  <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${style.chip}`}>{payment.method}</span>
                  <div className="flex items-center gap-3">
                    <AdminStatusPill value={payment.status} />
                    <span className="text-xs text-slate-400">{formatDate(payment.createdAt)}</span>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}
    </div>
  );
}