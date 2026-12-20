"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowUpRight, RefreshCw, ShoppingBag, Store, Users } from "lucide-react";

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
  return (
    <section className={`rounded-3xl border border-[#E0E9EC] bg-white p-5 shadow-sm md:p-6 ${className}`}>
      <div className="mb-5">
        <h2 className="text-base font-bold text-[#00252D]">{title}</h2>
        {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      </div>
      {children}
    </section>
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
    return <div className="h-16 rounded-xl border border-dashed border-white/15" />;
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
          <stop offset="0%" stopColor="#45C7DF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#45C7DF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#spark-fill)" />
      <polyline points={line} fill="none" stroke="#7BE0F2" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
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
              <circle
                key={row.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={row.color}
                strokeWidth="16"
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            ADMIN · MARKET PULSE
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Analytics<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">How Bechedaw is trading, powered by MongoDB aggregations.</p>
        </div>
        <Button
          variant="outline"
          className="h-10 rounded-xl border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={loading}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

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
          {/* hero: revenue + sparkline + mini stats */}
          <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#003F4D] to-[#0A7F98] p-6 text-white shadow-lg shadow-[#00252D]/15 md:p-8">
            <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#45C7DF]/20 blur-3xl" />
            <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-[#7BE0F2]">TOTAL REVENUE</p>
                <p className="mt-3 text-4xl font-black tracking-tight tabular-nums md:text-6xl">
                  {formatMoney(data.summary.totalRevenue)}
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/70">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {nf.format(data.summary.soldListings)} sold
                  </span>
                  <span>across {nf.format(data.summary.totalOrders)} orders</span>
                </p>
                <div className="mt-6 max-w-sm">
                  <p className="mb-1 text-[11px] font-semibold tracking-wider text-white/60 uppercase">Orders, last months</p>
                  <Sparkline values={data.monthlyOrders.map((row) => row.count)} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                {[
                  { icon: Users, label: "Users", value: nf.format(data.summary.totalUsers), note: `${data.summary.pendingApplications} pending applications` },
                  { icon: Store, label: "Sellers", value: nf.format(data.summary.totalSellers), note: `${data.summary.approvedSellers} approved · ${data.summary.pendingSellers} pending` },
                  { icon: ShoppingBag, label: "Active listings", value: nf.format(data.summary.activeListings), note: "live right now" },
                ].map(({ icon: Icon, label, value, note }) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold tracking-wider text-white/65 uppercase">{label}</p>
                      <Icon className="h-4 w-4 text-[#7BE0F2]" aria-hidden />
                    </div>
                    <p className="mt-1.5 text-2xl font-extrabold tabular-nums">{value}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-white/60">{note}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* insight strip (computed from the data above) */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: "Busiest month", value: insights.busiest, note: "most orders" },
              { label: "Orders per listing", value: insights.ordersPerListing, note: "demand vs supply" },
              { label: "Sold share", value: insights.soldShare, note: "sold of sold + active" },
              { label: "Seller approval rate", value: insights.approvalRate, note: "reviewed applications" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-[#E0E9EC] bg-[#FAFCFD] px-4 py-3">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">{item.label}</p>
                <p className="mt-1 text-xl font-extrabold text-[#00252D] tabular-nums">{item.value}</p>
                <p className="text-[11px] text-slate-400">{item.note}</p>
              </div>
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
                            index === 0 ? "bg-[#45C7DF] text-[#002F39]" : "bg-[#EEF4F6] text-slate-500"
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
                              className="h-full rounded-full bg-linear-to-r from-[#0E7C99] to-[#45C7DF]"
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
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#B9E8F0]" />Listings</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#0E7C99]" />Orders</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max items-end gap-3 border-b border-[#E0E9EC] px-1" style={{ height: CHART_H + 8 }}>
          {months.map((month, i) => {
            const l = listMap.get(month) ?? 0;
            const o = orderMap.get(month) ?? 0;
            return (
              <div key={month} className="flex w-11 items-end justify-center gap-1" title={`${monthLabel(month)}: ${l} listings, ${o} orders`}>
                {[
                  { v: l, cls: "bg-[#B9E8F0]" },
                  { v: o, cls: "bg-[#0E7C99]" },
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