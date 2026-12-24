"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Percent,
  RefreshCw,
  Repeat,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { adminApi, formatMoney, type AdminAnalytics } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const nf = new Intl.NumberFormat("en-US");

function monthLabel(value: string) {
  return new Date(`${value}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

function monthShort(value: string) {
  return new Date(`${value}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  });
}

const STATUS_COLORS: Record<string, string> = {
  active: "#0E7C99",
  approved: "#0E7C99",
  pending: "#F59E0B",
  sold: "#10B981",
  rejected: "#EF4444",
  inactive: "#94A3B8",
};
const FALLBACK_COLORS = ["#45C7DF", "#6366F1", "#EC4899", "#14B8A6", "#A78BFA"];

function statusColor(status: string, index: number) {
  return STATUS_COLORS[status.toLowerCase()] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

/* ---------- small building blocks ---------- */

/* A number that counts up when it appears or changes. */
function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.3,
      ease: "easeOut",
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <>{format(shown)}</>;
}

function SectionCard({
  title,
  hint,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white p-5 shadow-sm md:p-6 ${className}`}
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-[#48CAE4] via-violet-400 to-amber-300" />
      <div className="mb-5">
        <h2 className="text-base font-black text-[#00252D]">{title}</h2>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>
      {children}
    </motion.section>
  );
}

function EmptyNote({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-slate-500">{text}</p>;
}

/** Area sparkline drawn from a list of counts. */
function Sparkline({ values }: { values: number[] }) {
  const w = 260;
  const h = 64;
  const pad = 4;
  if (values.length < 2 || values.every((v) => v === 0)) {
    return <div className="h-16 rounded-xl border border-dashed border-[#B9E8F0]" />;
  }
  const max = Math.max(1, ...values);
  const step = (w - pad * 2) / (values.length - 1);
  const pts = values.map((v, i) => [pad + i * step, h - pad - (v / max) * (h - pad * 2)] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${pad},${h - pad} ${line} ${w - pad},${h - pad}`;
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-16 w-full" role="img" aria-label="Orders trend">
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#48CAE4" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#45C7DF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#spark-fill)" />
      <motion.polyline
        points={line}
        fill="none"
        stroke="#0096C7"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
      <circle cx={lx} cy={ly} r="3.5" fill="#fff" stroke="#45C7DF" strokeWidth="2" />
    </svg>
  );
}

/** Donut chart for the listing status mix. */
function Donut({ rows, total }: { rows: Array<{ label: string; value: number; color: string }>; total: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative mx-auto h-44 w-44 shrink-0">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Listing status mix">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#EEF4F6" strokeWidth="16" />
        {total > 0 &&
          rows.map((row) => {
            const len = (row.value / total) * c;
            const el = (
              <motion.circle
                initial={{ opacity: 0, strokeWidth: 4 }}
                animate={{ opacity: 1, strokeWidth: 16 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                key={row.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={row.color}
                strokeDasharray={`${Math.max(len - 2, 0)} ${c}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-2xl font-extrabold text-[#00252D] tabular-nums">{nf.format(total)}</p>
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">listings</p>
        </div>
      </div>
    </div>
  );
}

function mergeByName(rows: Array<{ name: string; count: number }>) {
  const map = new Map<string, number>();
  for (const row of rows) {
    const name = row.name?.trim() || "Unknown";
    map.set(name, (map.get(name) ?? 0) + row.count);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

/* ---------- page ---------- */

export default function AdminAnalyticsPage() {
  const reduce = useReducedMotion();
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      adminApi.analytics()
        .then((result) => { if (active) setData(result); })
        .catch((error) => toast.error(error instanceof Error ? error.message : "Failed to load analytics."))
        .finally(() => { if (active) setLoading(false); });
    });
    return () => { active = false; };
  }, [reloadKey]);

  const insights = useMemo(() => {
    if (!data) return null;
    const busiest = [...data.monthlyOrders].sort((a, b) => b.count - a.count)[0];
    const listed = data.monthlyListings.reduce((sum, row) => sum + row.count, 0);
    const ordered = data.monthlyOrders.reduce((sum, row) => sum + row.count, 0);
    const approved = data.approvalTrends.reduce((sum, row) => sum + row.approved, 0);
    const rejected = data.approvalTrends.reduce((sum, row) => sum + row.rejected, 0);
    const sellThrough = data.summary.soldListings + data.summary.activeListings;
    return {
      busiest: busiest && busiest.count > 0 ? monthLabel(busiest.month) : "n/a",
      ordersPerListing: listed > 0 ? (ordered / listed).toFixed(2) : "0",
      approvalRate: approved + rejected > 0 ? `${Math.round((approved / (approved + rejected)) * 100)}%` : "n/a",
      soldShare: sellThrough > 0 ? `${Math.round((data.summary.soldListings / sellThrough) * 100)}%` : "0%",
    };
  }, [data]);

  const categories = useMemo(
    () => (data ? mergeByName(data.popularCategories) : []),
    [data],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* header */}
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
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">ADMIN · MARKET PULSE</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Market{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">analytics</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">How Bechedaw is trading right now.</p>
          </motion.div>

          {/* live equaliser */}
          <div aria-hidden className="hidden h-16 items-end gap-1.5 lg:flex">
            {[40, 70, 52, 90, 62, 100, 76, 58].map((height, i) => (
              <motion.span
                key={i}
                className="w-3 origin-bottom rounded-t-full bg-linear-to-t from-[#0096C7] to-[#90E0EF]"
                style={{ height: `${height}%` }}
                animate={reduce ? undefined : { scaleY: [1, 0.45, 1] }}
                transition={{ duration: 1.6, delay: i * 0.14, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </div>

          <Button
            className="h-11 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </section>

      {loading && !data ? (
        <div className="space-y-6" aria-busy="true">
          <div className="h-56 animate-pulse rounded-3xl bg-[#E6F0F3]" />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="h-64 animate-pulse rounded-3xl bg-[#EEF4F6] lg:col-span-2" />
            <div className="h-64 animate-pulse rounded-3xl bg-[#EEF4F6]" />
          </div>
        </div>
      ) : null}

      {!loading && !data ? (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
          <AlertCircle className="h-5 w-5" />
          Could not load analytics. Try refreshing.
        </div>
      ) : null}

      {data && insights ? (
        <>
          {/* revenue + people */}
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <motion.section
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-3xl border border-[#B9E8F0] bg-linear-to-br from-white to-[#E6F9FC] p-6 shadow-sm md:p-8"
            >
              <Wallet aria-hidden className="absolute -top-4 -right-4 size-36 -rotate-12 text-[#0096C7]/10" />
              <div className="relative">
                <p className="text-xs font-bold tracking-[0.2em] text-[#087F98]">TOTAL REVENUE</p>
                <p className="mt-3 text-4xl font-black tracking-tight text-[#00252D] tabular-nums md:text-6xl">
                  <CountUp value={data.summary.totalRevenue} format={formatMoney} />
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {nf.format(data.summary.soldListings)} sold
                  </span>
                  <span>across {nf.format(data.summary.totalOrders)} orders</span>
                </p>
                <div className="mt-6">
                  <p className="mb-1 text-[11px] font-bold tracking-wider text-slate-500 uppercase">Orders, last months</p>
                  <Sparkline values={data.monthlyOrders.map((row) => row.count)} />
                </div>
              </div>
            </motion.section>

            <div className="grid gap-4">
              {[
                { icon: Users, label: "Users", value: data.summary.totalUsers, note: `${data.summary.pendingApplications} pending applications`, card: "from-violet-100 border-violet-200", badge: "bg-violet-500" },
                { icon: Store, label: "Sellers", value: data.summary.totalSellers, note: `${data.summary.approvedSellers} approved · ${data.summary.pendingSellers} pending`, card: "from-amber-100 border-amber-200", badge: "bg-amber-500" },
                { icon: ShoppingBag, label: "Active listings", value: data.summary.activeListings, note: "live right now", card: "from-emerald-100 border-emerald-200", badge: "bg-emerald-500" },
              ].map(({ icon: Icon, label, value, note, card, badge }, i) => (
                <motion.div
                  key={label}
                  initial={reduce ? false : { opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={reduce ? undefined : { x: -6 }}
                  transition={{ type: "spring", stiffness: 220, damping: 18, delay: reduce ? 0 : i * 0.1 }}
                  className={`flex items-center gap-4 rounded-3xl rounded-tr-none border bg-linear-to-r to-white p-4 shadow-sm ${card}`}
                >
                  <span className={`grid size-12 shrink-0 place-items-center rounded-2xl rounded-tr-none text-white shadow ${badge}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">{label}</p>
                    <p className="truncate text-xs text-slate-500">{note}</p>
                  </div>
                  <p className="text-3xl font-black text-[#00252D] tabular-nums">
                    <CountUp value={value} format={(n) => nf.format(n)} />
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* insight strip (computed from the data above), shaped like price tags */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Busiest month", value: insights.busiest, note: "most orders", icon: CalendarDays, color: "text-[#0096C7]" },
              { label: "Orders per listing", value: insights.ordersPerListing, note: "demand vs supply", icon: Repeat, color: "text-violet-500" },
              { label: "Sold share", value: insights.soldShare, note: "sold of sold + active", icon: Percent, color: "text-amber-500" },
              { label: "Seller approval rate", value: insights.approvalRate, note: "reviewed applications", icon: CheckCircle2, color: "text-emerald-500" },
            ].map(({ label, value, note, icon: Icon, color }, i) => (
              <motion.div
                key={label}
                initial={reduce ? false : { opacity: 0, rotate: -6, y: 18 }}
                animate={{ opacity: 1, rotate: 0, y: 0 }}
                whileHover={reduce ? undefined : { rotate: i % 2 ? 2 : -2, y: -4 }}
                transition={{ type: "spring", stiffness: 240, damping: 14, delay: reduce ? 0 : 0.2 + i * 0.08 }}
                className="relative rounded-2xl rounded-tr-[2rem] border-2 border-dashed border-[#B9E8F0] bg-white px-4 py-3"
              >
                <span aria-hidden className="absolute top-3 right-3 size-3 rounded-full border-2 border-[#48CAE4] bg-[#F4FAFC]" />
                <Icon aria-hidden className={`size-5 ${color}`} />
                <p className="mt-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">{label}</p>
                <p className="mt-1 text-xl font-black text-[#00252D] tabular-nums">{value}</p>
                <p className="text-[11px] text-slate-400">{note}</p>
              </motion.div>
            ))}
          </div>

          {/* listings vs orders per month + status donut */}
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <SectionCard title="Listings vs orders" hint="Supply and demand, month by month">
              {data.monthlyListings.length === 0 && data.monthlyOrders.length === 0 ? (
                <EmptyNote text="No activity recorded yet." />
              ) : (
                <MonthlyColumns
                  listings={data.monthlyListings}
                  orders={data.monthlyOrders}
                  animate={!reduce}
                />
              )}
            </SectionCard>

            <SectionCard title="Listing status" hint="Where every listing stands">
              {data.listingStatuses.length === 0 ? (
                <EmptyNote text="No listings yet." />
              ) : (
                (() => {
                  const total = data.listingStatuses.reduce((sum, row) => sum + row.count, 0);
                  const rows = data.listingStatuses.map((row, i) => ({
                    label: row.status,
                    value: row.count,
                    color: statusColor(row.status, i),
                  }));
                  return (
                    <div className="space-y-5">
                      <Donut rows={rows} total={total} />
                      <ul className="space-y-2">
                        {rows.map((row) => (
                          <li key={row.label} className="flex items-center justify-between text-sm">
                            <span className="flex items-center gap-2 text-slate-600 capitalize">
                              <span className="h-2.5 w-2.5 rounded-full" style={{ background: row.color }} />
                              {row.label}
                            </span>
                            <span className="font-semibold text-[#00252D] tabular-nums">
                              {nf.format(row.value)}
                              <span className="ml-1.5 text-xs font-normal text-slate-400">
                                {total ? Math.round((row.value / total) * 100) : 0}%
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()
              )}
            </SectionCard>
          </div>

          {/* categories + approvals */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SectionCard title="Popular categories" hint="Ranked by number of listings">
              {categories.length === 0 ? (
                <EmptyNote text="No categories used yet." />
              ) : (
                <ol className="space-y-3">
                  {(() => {
                    const max = Math.max(1, ...categories.map((row) => row.count));
                    return categories.map((row, index) => (
                      <li key={row.name} className="flex items-center gap-3">
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-black ${
                            index === 0 ? "bg-amber-400 text-white" : "bg-[#DDF6FB] text-[#087F98]"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex justify-between gap-3 text-sm">
                            <span className="truncate font-semibold text-[#163740]">{row.name}</span>
                            <span className="text-slate-500 tabular-nums">{nf.format(row.count)}</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[#EEF4F6]">
                            <motion.div
                              className="h-full rounded-full bg-linear-to-r from-[#0096C7] via-violet-400 to-pink-400"
                              initial={reduce ? false : { width: 0 }}
                              animate={{ width: `${Math.round((row.count / max) * 100)}%` }}
                              transition={{ duration: 0.7, delay: index * 0.06, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                      </li>
                    ));
                  })()}
                </ol>
              )}
            </SectionCard>

            <SectionCard title="Seller approvals" hint="Approved vs rejected applications per month">
              {data.approvalTrends.length === 0 ? (
                <EmptyNote text="No applications reviewed yet." />
              ) : (
                <ul className="space-y-3">
                  {data.approvalTrends.map((row) => {
                    const total = row.approved + row.rejected;
                    const pct = total ? Math.round((row.approved / total) * 100) : 0;
                    return (
                      <li key={row.month} className="rounded-2xl border border-[#E6F0F3] bg-[#FAFCFD] p-3.5">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="font-semibold text-[#163740]">{monthLabel(row.month)}</span>
                          <span className="text-xs font-bold text-[#087F98]">{pct}% approved</span>
                        </div>
                        <div className="flex h-2.5 overflow-hidden rounded-full bg-[#E6F0F3]">
                          <div className="h-full bg-emerald-500" style={{ width: `${total ? (row.approved / total) * 100 : 0}%` }} />
                          <div className="h-full bg-red-400" style={{ width: `${total ? (row.rejected / total) * 100 : 0}%` }} />
                        </div>
                        <div className="mt-2 flex gap-4 text-xs">
                          <span className="text-emerald-600">{row.approved} approved</span>
                          <span className="text-red-600">{row.rejected} rejected</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </SectionCard>
          </div>
        </>
      ) : null}
    </div>
  );
}

/* ---------- grouped columns ---------- */

function MonthlyColumns({
  listings,
  orders,
  animate,
}: {
  listings: Array<{ month: string; count: number }>;
  orders: Array<{ month: string; count: number }>;
  animate: boolean;
}) {
  const months = Array.from(new Set([...listings.map((r) => r.month), ...orders.map((r) => r.month)])).sort();
  const listMap = new Map(listings.map((r) => [r.month, r.count]));
  const orderMap = new Map(orders.map((r) => [r.month, r.count]));
  const max = Math.max(1, ...months.map((m) => Math.max(listMap.get(m) ?? 0, orderMap.get(m) ?? 0)));
  const CHART_H = 180;

  return (
    <div>
      <div className="mb-4 flex gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-violet-300" />Listings</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#0096C7]" />Orders</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max items-end gap-3 border-b border-[#E0E9EC] px-1" style={{ height: CHART_H + 8 }}>
          {months.map((month, i) => {
            const l = listMap.get(month) ?? 0;
            const o = orderMap.get(month) ?? 0;
            return (
              <div key={month} className="flex w-11 items-end justify-center gap-1" title={`${monthLabel(month)}: ${l} listings, ${o} orders`}>
                {[
                  { v: l, cls: "bg-linear-to-t from-violet-300 to-violet-200" },
                  { v: o, cls: "bg-linear-to-t from-[#0096C7] to-[#48CAE4]" },
                ].map((bar, j) => (
                  <div key={j} className="flex w-4 flex-col items-center justify-end" style={{ height: CHART_H }}>
                    <span className="mb-1 text-[10px] font-semibold text-slate-500 tabular-nums">{bar.v || ""}</span>
                    <motion.div
                      className={`w-full rounded-t-md ${bar.cls}`}
                      initial={animate ? { height: 0 } : false}
                      animate={{ height: Math.max((bar.v / max) * (CHART_H - 20), bar.v ? 3 : 0) }}
                      transition={{ duration: 0.6, delay: i * 0.04 + j * 0.05, ease: "easeOut" }}
                    />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex min-w-max gap-3 px-1">
          {months.map((month) => (
            <span key={month} className="w-11 text-center text-[11px] font-medium text-slate-500">
              {monthShort(month)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}