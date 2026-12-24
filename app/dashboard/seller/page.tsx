"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "framer-motion";
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import {
  dashboardApi,
  formatDate,
  formatMoney,
  type SellerDashboardSummary,
} from "@/lib/dashboard-api";

const nf = new Intl.NumberFormat("en-US");

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

function CountUp({ value, format = (n: number) => nf.format(n) }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (v) => format(Math.round(v)));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 1.1, ease: "easeOut" });
    return () => controls.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

function StatTile({
  icon: Icon,
  label,
  value,
  note,
  tone,
  chip,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  note: string;
  tone: string;
  chip: string;
}) {
  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -8, rotate: -1.5 }}
      className={`group relative overflow-hidden rounded-3xl rounded-tr-none border bg-linear-to-br p-5 shadow-sm transition-shadow hover:shadow-lg ${tone}`}
    >
      <span aria-hidden className="absolute top-3 right-3 size-3 rounded-full bg-white ring-4 ring-black/5" />
      <Icon aria-hidden className="absolute -right-4 -bottom-5 size-24 -rotate-12 text-[#00252D]/5 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-110" />
      <span className={`grid size-11 place-items-center rounded-2xl text-white shadow ${chip}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="relative mt-4 text-4xl font-black tracking-tight text-[#00252D] tabular-nums">
        <CountUp value={value} />
      </p>
      <p className="relative mt-1 text-[11px] font-bold tracking-[0.14em] text-[#24434C] uppercase">{label}</p>
      <p className="relative text-xs text-slate-500">{note}</p>
    </motion.div>
  );
}

export default function SellerDashboardPage() {
  const reduce = useReducedMotion();
  const { user, isPending, isApprovedSeller, isPendingSeller } = useSellerAccess("/dashboard/seller");
  const [summary, setSummary] = useState<SellerDashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApprovedSeller) return;
    let cancelled = false;
    dashboardApi
      .sellerSummary()
      .then((data) => {
        if (!cancelled) setSummary(data.summary);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your workspace.");
      });
    return () => {
      cancelled = true;
    };
  }, [isApprovedSeller]);

  const monthlyTrend = useMemo(
    () =>
      (summary?.monthlyRevenue ?? []).map((r) => {
        const orderPoint = (summary?.monthlyOrders ?? []).find((o) => o.month === r.month);
        return { month: r.month, label: r.month.slice(5), revenue: r.revenue, orders: orderPoint?.count ?? 0 };
      }).length
        ? (summary?.monthlyRevenue ?? []).map((r) => {
            const orderPoint = (summary?.monthlyOrders ?? []).find((o) => o.month === r.month);
            return { month: r.month, label: r.month.slice(5), revenue: r.revenue, orders: orderPoint?.count ?? 0 };
          })
        : (summary?.monthlyOrders ?? []).map((o) => ({ month: o.month, label: o.month.slice(5), revenue: 0, orders: o.count })),
    [summary],
  );

  if (isPending || !user) {
    return <p className="text-sm text-slate-500">Loading your seller workspace...</p>;
  }

  if (isPendingSeller) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] px-8 py-12 text-center text-[#00252D] ring-1 ring-[#D7EEF4]"
        >
          <div aria-hidden className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#45C7DF]/20" />
          <motion.div
            animate={reduce ? undefined : { rotate: [0, -8, 8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="relative mx-auto grid size-20 place-items-center rounded-3xl bg-amber-200 text-amber-700"
          >
            <Clock3 className="h-10 w-10" />
          </motion.div>
          <h1 className="relative mt-6 text-3xl font-extrabold tracking-tight">
            Seller approval pending<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="relative mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">
            Your seller application is under admin review. You can log in and browse the marketplace,
            but listing creation and seller tools unlock after approval.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/user/become-seller" />}
            className="relative mt-7 h-11 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] hover:brightness-110"
          >
            Check application status <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    );
  }

  if (!isApprovedSeller) {
    return (
      <div className="mx-auto max-w-3xl py-14 text-center">
        <Store className="mx-auto h-12 w-12 text-[#45C7DF]" />
        <h1 className="mt-5 text-2xl font-extrabold text-[#00252D]">Seller access required</h1>
        <p className="mt-2 text-sm text-slate-500">Apply to become a seller to use this workspace.</p>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/user/become-seller" />}
          className="mt-6 h-11 rounded-xl bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white hover:brightness-110"
        >
          Become a seller
        </Button>
      </div>
    );
  }

  const active = summary?.activeListings ?? 0;
  const pending = summary?.pendingListings ?? 0;
  const sold = summary?.soldListings ?? 0;
  const listingTotal = Math.max(active + pending + sold, 1);
  const orders = summary?.recentOrders ?? [];
  const categoryData = (summary?.popularCategories ?? []).slice(0, 6);
  const statusData = (summary?.listingStatusDistribution ?? []).map((s) => ({ name: s.status, count: s.count }));

  const tiles = [
    { label: "Active listings", value: active, note: "live for users", icon: Package, tone: "from-[#DDF6FB] to-white border-[#B9E8F0]", chip: "bg-[#0096C7]" },
    { label: "Pending listings", value: pending, note: "waiting for admin", icon: ClipboardList, tone: "from-amber-100 to-white border-amber-200", chip: "bg-amber-500" },
    { label: "Sold listings", value: sold, note: "all time", icon: Store, tone: "from-emerald-100 to-white border-emerald-200", chip: "bg-emerald-500" },
    { label: "Orders received", value: summary?.totalOrdersReceived ?? 0, note: "from users", icon: ShoppingBag, tone: "from-violet-100 to-white border-violet-200", chip: "bg-violet-500" },
    { label: "Pending shipments", value: summary?.pendingShipments ?? 0, note: "ready to send", icon: Truck, tone: "from-rose-100 to-white border-rose-200", chip: "bg-rose-500" },
  ];

  return (
    <motion.div className="mx-auto max-w-7xl space-y-6" variants={stagger} initial="hidden" animate="show">
      {/* hero */}
      <motion.section variants={rise} className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 ring-1 ring-[#D7EEF4] md:p-8">
        {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25", "top-4 left-1/2 size-40 bg-amber-300/30"].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
              </span>
              SELLER WORKSPACE
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Welcome back,{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">
                {user.name?.split(" ")[0] ?? "seller"}
              </span>{" "}
              <motion.span
                aria-hidden
                className="inline-block origin-[70%_70%]"
                animate={reduce ? undefined : { rotate: [0, 18, -8, 18, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2.5 }}
              >
                👋
              </motion.span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">Your listings, sales, and shipments at a glance.</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/seller/listings/create" />}
                className="h-11 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110"
              >
                Create listing <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/seller/sales" />}
                variant="outline"
                className="h-11 rounded-full border-[#BFE3EC] bg-white px-6 font-bold text-[#00404F] hover:bg-[#F0FAFC]"
              >
                View sales
              </Button>
            </div>
          </div>

          {/* revenue, hanging like a price tag */}
          <motion.div
            animate={reduce ? undefined : { rotate: [-2, 2, -2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "top center" }}
            className="flex flex-col items-center"
          >
            <span aria-hidden className="h-6 w-px bg-[#0A7F98]/40" />
            <div className="relative w-full rounded-3xl rounded-t-[2.5rem] bg-linear-to-br from-[#48CAE4] to-[#B8EEF8] p-6 pt-11 text-center shadow-xl shadow-[#48CAE4]/30">
              <span aria-hidden className="absolute top-4 left-1/2 size-4 -translate-x-1/2 rounded-full bg-white ring-4 ring-white/50" />
              <p className="flex items-center justify-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#00404F]">
                <DollarSign className="h-4 w-4" /> SALES REVENUE
              </p>
              <p className="mt-2 text-4xl font-black tracking-tight text-[#00252D] tabular-nums md:text-5xl">
                <CountUp value={summary?.totalSalesRevenue ?? 0} format={(n) => formatMoney(n)} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#00404F]">Earned from paid orders</p>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* colourful tiles */}
      <section aria-label="Totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {tiles.map((tile) => (
          <StatTile key={tile.label} {...tile} />
        ))}
      </section>

      {/* listing pipeline */}
      <motion.section variants={rise}>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#00252D]">Listing pipeline</h2>
          <p className="text-xs text-slate-500">Where your {nf.format(active + pending + sold)} listings stand</p>
        </div>
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#EEF4F6]">
          {[
            { key: "Active", count: active, color: "bg-[#45C7DF]" },
            { key: "Pending", count: pending, color: "bg-amber-400" },
            { key: "Sold", count: sold, color: "bg-emerald-500" },
          ].map((seg, i) => (
            <motion.div
              key={seg.key}
              className={`h-full ${seg.color}`}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${(seg.count / listingTotal) * 100}%` }}
              transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease: "easeOut" }}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#45C7DF]" />Active <b className="text-[#00252D]">{active}</b></span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />Pending <b className="text-[#00252D]">{pending}</b></span>
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Sold <b className="text-[#00252D]">{sold}</b></span>
        </div>
      </motion.section>

      {/* analytics */}
      <motion.section variants={rise} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl border border-t-4 border-[#E0E9EC] border-t-[#48CAE4] bg-white p-5 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#00252D]">Monthly trends</h2>
          <p className="text-xs text-slate-500">Revenue and orders received (from aggregation)</p>
          {monthlyTrend.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No trend data yet.</p>
          ) : (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F6" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#6B818A" />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} stroke="#6B818A" />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} stroke="#6B818A" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="revenue" name="Revenue (BDT)" stroke="#0096C7" strokeWidth={3} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="orders" name="Orders" stroke="#A855F7" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="space-y-6">
          <div className="rounded-3xl border border-t-4 border-[#E0E9EC] border-t-violet-400 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#00252D]">Listing status distribution</h2>
            {statusData.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No listings yet.</p>
            ) : (
              <div className="mt-4 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} layout="vertical" margin={{ left: 8, right: 8, top: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F6" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={70} />
                    <Tooltip />
                    <Bar dataKey="count" name="Listings" fill="#45C7DF" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          <div className="rounded-3xl border border-t-4 border-[#E0E9EC] border-t-amber-400 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#00252D]">Popular categories</h2>
            <p className="text-xs text-slate-500">By your listing count</p>
            {categoryData.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No category data yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {categoryData.map((c) => {
                  const max = Math.max(1, ...categoryData.map((x) => x.count));
                  return (
                    <li key={c.categoryId ?? c.name}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-[#00252D]">{c.name}</span>
                        <span className="tabular-nums text-slate-500">{c.count}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-[#EEF4F6]">
                        <motion.div
                          className="h-full rounded-full bg-linear-to-r from-[#48CAE4] to-violet-400"
                          initial={reduce ? false : { width: 0 }}
                          animate={{ width: `${(c.count / max) * 100}%` }}
                          transition={{ duration: 0.9, delay: 0.4 }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </motion.section>

      {/* recent orders */}
      <motion.section variants={rise}>
        <div className="mb-3 flex items-end justify-between border-b-2 border-[#48CAE4] pb-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#00252D]">Recent orders</h2>
            <p className="text-xs text-slate-500">Orders placed for your listings</p>
          </div>
          <Link href="/dashboard/seller/sales" className="inline-flex items-center gap-1 text-xs font-bold text-[#087F98] hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-12 text-center">
            <ShoppingBag className="mx-auto h-8 w-8 text-[#9CC4CE]" />
            <p className="mt-3 text-sm font-medium text-[#24434C]">No orders yet</p>
            <p className="mt-1 text-xs text-slate-500">Orders for your listings will appear here.</p>
          </div>
        ) : (
          <ol>
            {orders.map((order, index) => (
              <motion.li
                key={order._id}
                initial={reduce ? false : { opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.06, duration: 0.4, ease: "easeOut" }}
                className="group relative grid items-center gap-x-5 gap-y-2 border-b border-[#E3ECEF] bg-linear-to-r from-transparent to-transparent py-4 pl-5 transition-colors hover:from-[#EAF9FC] md:grid-cols-[110px_minmax(0,1.4fr)_110px_auto_auto_90px]"
              >
                <span aria-hidden className="absolute inset-y-3 left-0 w-1 rounded-full bg-[#45C7DF]" />
                <span className="w-fit rounded-lg bg-[#E0F6FB] px-2.5 py-1 font-mono text-xs font-bold text-[#087F98]">
                  #{order._id.slice(-8)}
                </span>
                <p className="truncate font-bold text-[#00252D] transition-transform duration-300 group-hover:translate-x-1">{order.listingTitle}</p>
                <p className="text-lg font-black tabular-nums text-[#0E7C99]">{formatMoney(order.amount)}</p>
                <StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} />
                <StatusBadge value={order.status} tone={orderStatusTone(order.status)} />
                <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
              </motion.li>
            ))}
          </ol>
        )}
      </motion.section>
    </motion.div>
  );
}