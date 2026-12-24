"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, animate } from "framer-motion";
import { Banknote, CheckCircle2, Clock, CreditCard, Receipt, RotateCcw, Search, Wallet, type LucideIcon } from "lucide-react";

import { AdminStatusPill } from "@/components/admin/detail-panel";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type Payment,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

function pillClass(selected: boolean) {
  return `inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold transition hover:-translate-y-0.5 ${
    selected
      ? "border-transparent bg-linear-to-r from-[#0096C7] to-[#48CAE4] text-white shadow-md shadow-[#48CAE4]/40"
      : "border-[#D7EEF4] bg-white text-slate-600 hover:border-[#48CAE4] hover:text-[#087F98]"
  }`;
}

/* A number that counts up when it appears or changes. */
function CountUp({ value, format = String }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.1,
      ease: "easeOut",
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <>{format(shown)}</>;
}

const FLOAT_SPOTS = [
  { place: "top-5 right-[8%]", color: "bg-[#0096C7]" },
  { place: "bottom-6 right-[22%]", color: "bg-violet-500" },
  { place: "top-1/2 right-[3%]", color: "bg-amber-500" },
];

/* Light page header: drifting blobs, floating price-tag icons, gradient title. */
function AdminHero({
  eyebrow,
  title,
  accent,
  text,
  icons,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  text: string;
  icons: LucideIcon[];
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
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

      {icons.slice(0, 3).map((Icon, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute hidden size-12 place-items-center rounded-2xl rounded-tr-none text-white shadow-lg md:grid ${FLOAT_SPOTS[i].place} ${FLOAT_SPOTS[i].color}`}
          animate={reduce ? undefined : { y: [0, -12, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon className="size-5" />
        </motion.span>
      ))}

      <motion.div
        className="relative md:pr-56"
        initial={reduce ? false : { opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
          {title}{" "}
          <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">{accent}</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate-600">{text}</p>
      </motion.div>
      {children ? <div className="relative mt-6">{children}</div> : null}
    </section>
  );
}

const TILE_TONES = {
  cyan: { card: "from-[#DDF6FB] to-white border-[#B9E8F0]", icon: "bg-[#0096C7]" },
  green: { card: "from-emerald-100 to-white border-emerald-200", icon: "bg-emerald-500" },
  amber: { card: "from-amber-100 to-white border-amber-200", icon: "bg-amber-500" },
  violet: { card: "from-violet-100 to-white border-violet-200", icon: "bg-violet-500" },
  red: { card: "from-red-100 to-white border-red-200", icon: "bg-red-500" },
};

function StatTile({
  label,
  value,
  format,
  icon: Icon,
  tone,
  loading,
  index = 0,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  icon: LucideIcon;
  tone: keyof typeof TILE_TONES;
  loading?: boolean;
  index?: number;
}) {
  const reduce = useReducedMotion();
  const style = TILE_TONES[tone];

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={{ type: "spring", stiffness: 220, damping: 16, delay: reduce ? 0 : index * 0.08 }}
      className={`relative overflow-hidden rounded-3xl border bg-linear-to-br p-4 shadow-sm ${style.card}`}
    >
      <Icon aria-hidden className="absolute -right-4 -bottom-5 size-20 -rotate-12 text-[#00252D]/5" />
      <span className={`grid size-10 place-items-center rounded-2xl rounded-tr-none text-white shadow ${style.icon}`}>
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase">{label}</p>
      <p className="text-2xl font-black text-[#00252D] tabular-nums">
        {loading ? "…" : <CountUp value={value} format={format} />}
      </p>
    </motion.div>
  );
}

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
      <AdminHero eyebrow="ADMIN · MONEY MOVEMENT" title="Money" accent="flow" text="All payment records and platform-wide revenue." icons={[Banknote, CreditCard, Receipt]}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="rounded-3xl border border-[#B9E8F0] bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#087F98]">
              <Wallet className="size-4" aria-hidden /> PLATFORM REVENUE
            </p>
            <p className="mt-2 text-4xl font-black tracking-tight text-[#00252D] tabular-nums">
              {loading ? "…" : <CountUp value={stats.revenue} format={formatMoney} />}
            </p>
            <p className="mt-1 text-xs text-slate-500">Paid payments only</p>
          </div>
          <StatTile index={1} label="Paid" value={stats.paid} loading={loading} icon={CheckCircle2} tone="green" />
          <StatTile index={2} label="Pending" value={stats.pending} loading={loading} icon={Clock} tone="amber" />
          <StatTile index={3} label="Refunded" value={stats.refunded} loading={loading} icon={RotateCcw} tone="violet" />
        </div>
      </AdminHero>

      {/* filters */}
      <div className="space-y-4">
        <label className="relative block">
          <span className="sr-only">Search transaction, order, user, or seller</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transaction, order, user, or seller…"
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
                className={pillClass(selected)}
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
        <ol className="overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white shadow-sm">
          <li aria-hidden className="h-2 bg-linear-to-r from-[#48CAE4] via-violet-400 to-amber-300" />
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