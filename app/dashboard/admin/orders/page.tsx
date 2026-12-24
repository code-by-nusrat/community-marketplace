"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Eye, Package, RotateCcw, Search, Truck, Loader2, type LucideIcon } from "lucide-react";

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

const primaryButton =
  "rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110";

function pillClass(selected: boolean) {
  return `inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold transition hover:-translate-y-0.5 ${
    selected
      ? "border-transparent bg-linear-to-r from-[#0096C7] to-[#48CAE4] text-white shadow-md shadow-[#48CAE4]/40"
      : "border-[#D7EEF4] bg-white text-slate-600 hover:border-[#48CAE4] hover:text-[#087F98]"
  }`;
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

const CONFIRM_TONES = {
  danger: { header: "from-red-500 to-rose-400", button: "bg-red-600 hover:bg-red-700" },
  good: { header: "from-emerald-500 to-teal-400", button: "bg-emerald-600 hover:bg-emerald-700" },
  info: { header: "from-[#0096C7] to-[#48CAE4]", button: "bg-[#0096C7] hover:bg-[#087F98]" },
  warn: { header: "from-amber-500 to-orange-400", button: "bg-amber-600 hover:bg-amber-700" },
};

/* The designed "are you sure?" card with a spinner while it works. */
function ConfirmCard({
  open,
  title,
  message,
  action,
  icon: Icon,
  tone,
  busy,
  name,
  detail,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  action: string;
  icon: LucideIcon;
  tone: keyof typeof CONFIRM_TONES;
  busy: boolean;
  name?: string;
  detail?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const style = CONFIRM_TONES[tone];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-[#00252D]/40 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!busy) onCancel();
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            className="w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={`relative h-24 overflow-hidden bg-linear-to-br ${style.header}`}>
              <div aria-hidden className="absolute -top-10 -right-8 size-32 rounded-full bg-white/20" />
              <div aria-hidden className="absolute -bottom-12 -left-6 size-28 rounded-full bg-white/15" />
            </div>
            <div className="px-6 pb-6">
              <span className={`relative -mt-9 mx-auto grid size-18 place-items-center rounded-2xl rounded-tr-none border-4 border-white bg-linear-to-br text-white shadow-lg ${style.header}`}>
                <Icon className="size-8" aria-hidden />
              </span>
              <h2 id="confirm-title" className="mt-4 text-xl font-extrabold text-[#00252D]">{title}</h2>
              <p id="confirm-message" className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
              {name ? (
                <div className="mt-4 rounded-2xl bg-[#F4FAFB] px-4 py-3 ring-1 ring-[#E0E9EC]">
                  <p className="truncate text-sm font-bold text-[#00252D]">{name}</p>
                  {detail ? <p className="truncate text-xs text-slate-500">{detail}</p> : null}
                </div>
              ) : null}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button autoFocus variant="outline" disabled={busy} className="h-11 rounded-xl border-[#D7E6EB]" onClick={onCancel}>
                  Cancel
                </Button>
                <Button className={`h-11 rounded-xl font-bold text-white ${style.button}`} disabled={busy} aria-busy={busy} onClick={onConfirm}>
                  {busy ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                      Please wait…
                    </>
                  ) : (
                    action
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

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

  const [refundTarget, setRefundTarget] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          setRefreshing(true);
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
            setRefreshing(false);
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
    setBusy(true);
    try {
      await adminApi.refundOrder(order._id);
      toast.success("Order refunded.");
      setDetail(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to refund order.");
    } finally {
      setBusy(false);
      setRefundTarget(null);
    }
  };

  const applyWith = (next: Partial<Applied>) => {
    setPage(1);
    setApplied({ search: searchInput.trim(), status, paymentStatus, from, to, ...next });
  };
  const dateInputClass = "h-10 rounded-xl border-[#D7E6EB] bg-white";

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <AdminHero eyebrow="ADMIN · ORDER DESK" title="Every" accent="order" text="Search by order ID, user, or listing. Filter by lifecycle, payment, and date." icons={[Package, Truck, Check]} />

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
              placeholder="Order id, user name/email, listing…"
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
          <Button className={`h-11 px-6 ${primaryButton}`} onClick={apply}>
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
                className={pillClass(selected)}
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
              { label: "User", value: detail.buyerName || detail.buyerId },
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
            <Button variant="outline" className="rounded-xl border-amber-200 text-amber-700" onClick={() => setRefundTarget(detail)}>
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
        <ol aria-busy={refreshing} className={`overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white shadow-sm transition-opacity ${refreshing ? "opacity-50" : ""}`}>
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
                <span className="w-fit rounded-lg bg-[#DDF6FB] px-2.5 py-1 font-mono text-xs font-bold text-[#087F98] ring-1 ring-[#B9E8F0]">
                  #{order._id.slice(-8).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#00252D] transition-transform duration-300 group-hover:translate-x-1">{order.listingTitle}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                </div>
                <div className="min-w-0 text-xs">
                  <p className="truncate text-sky-700">User: {order.buyerName || `${order.buyerId.slice(0, 8)}...`}</p>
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
                  <Button size="sm" className={`h-9 px-4 ${primaryButton}`} onClick={() => setDetail(order)}>
                    <Eye className="mr-1 h-3.5 w-3.5" />Details
                  </Button>
                  {order.paymentStatus === "paid" && order.status !== "refunded" ? (
                    <Button size="sm" variant="outline" className="h-9 rounded-full border-amber-200 bg-amber-50 px-4 text-amber-700 hover:bg-amber-100" onClick={() => setRefundTarget(order)}>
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

      <ConfirmCard
        open={Boolean(refundTarget)}
        title="Refund this order?"
        message={refundTarget ? `${formatMoney(refundTarget.amount)} will be marked for refund.` : ""}
        action="Refund"
        icon={RotateCcw}
        tone="warn"
        busy={busy}
        name={refundTarget?.listingTitle}
        detail={refundTarget ? `#${refundTarget._id.slice(-8).toUpperCase()}` : undefined}
        onConfirm={() => refundTarget && void refund(refundTarget)}
        onCancel={() => setRefundTarget(null)}
      />
    </div>
  );
}