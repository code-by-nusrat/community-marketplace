"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  gradient,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  note: string;
  gradient: string;
}) {
  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -4 }}
      className={`group relative overflow-hidden rounded-3xl bg-linear-to-br ${gradient} p-5 text-white shadow-md shadow-black/5`}
    >
      <div aria-hidden className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
      <div className="relative flex items-center justify-between">
        <p className="text-[11px] font-bold tracking-[0.16em] text-white/85 uppercase">{label}</p>
        <span className="grid size-10 place-items-center rounded-xl bg-white/20">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="relative mt-4 text-4xl font-black tracking-tight tabular-nums">
        <CountUp value={value} />
      </p>
      <p className="relative mt-1 text-xs text-white/80">{note}</p>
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
          className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#00404F] to-[#0A7F98] px-8 py-12 text-center text-white shadow-lg shadow-[#00252D]/15"
        >
          <div aria-hidden className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-[#45C7DF]/20" />
          <motion.div
            animate={reduce ? undefined : { rotate: [0, -8, 8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="relative mx-auto grid size-20 place-items-center rounded-3xl bg-amber-400/20 text-amber-300"
          >
            <Clock3 className="h-10 w-10" />
          </motion.div>
          <h1 className="relative mt-6 text-3xl font-extrabold tracking-tight">
            Seller approval pending<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="relative mx-auto mt-3 max-w-lg text-sm leading-6 text-white/75">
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
          className="mt-6 h-11 rounded-xl bg-[#002F39] px-6 text-white hover:bg-[#004653]"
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

  const tiles = [
    { label: "Active listings", value: active, note: "live for buyers", icon: Package, gradient: "from-[#0E7C99] to-[#45C7DF]" },
    { label: "Pending listings", value: pending, note: "waiting for admin", icon: ClipboardList, gradient: "from-amber-500 to-yellow-400" },
    { label: "Sold listings", value: sold, note: "all time", icon: Store, gradient: "from-emerald-600 to-teal-400" },
    { label: "Orders received", value: summary?.totalOrdersReceived ?? 0, note: "from buyers", icon: ShoppingBag, gradient: "from-sky-600 to-blue-400" },
    { label: "Pending shipments", value: summary?.pendingShipments ?? 0, note: "ready to send", icon: Truck, gradient: "from-orange-500 to-rose-400" },
  ];

  return (
    <motion.div className="mx-auto max-w-7xl space-y-6" variants={stagger} initial="hidden" animate="show">
      {/* hero */}
      <motion.section
        variants={rise}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#00404F] to-[#0A7F98] p-6 text-white shadow-lg shadow-[#00252D]/15 md:p-8"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-10 h-64 w-64 rounded-full bg-[#45C7DF]/25 blur-3xl"
          animate={reduce ? undefined : { x: [0, -30, 0], y: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "18px 18px" }}
        />
        <div className="relative grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#7BE0F2]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
              </span>
              SELLER WORKSPACE
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">
              Welcome back, {user.name?.split(" ")[0] ?? "seller"}
              <span className="text-[#45C7DF]">.</span>
            </h1>
            <p className="mt-1 text-sm text-white/70">Your listings, sales, and shipments at a glance.</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/seller/listings/create" />}
                className="h-11 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-5 font-semibold text-[#03161D] shadow-md shadow-[#48CAE4]/30 hover:brightness-110"
              >
                Create listing <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/dashboard/seller/sales" />}
                variant="outline"
                className="h-11 rounded-xl border-white/30 bg-white/10 px-5 text-white hover:bg-white/20 hover:text-white"
              >
                View sales
              </Button>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
            <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#7BE0F2]">
              <DollarSign className="h-4 w-4" /> SALES REVENUE
            </p>
            <p className="mt-2 text-4xl font-black tracking-tight tabular-nums md:text-5xl">
              <CountUp value={summary?.totalSalesRevenue ?? 0} format={(n) => formatMoney(n)} />
            </p>
            <p className="mt-1 text-xs text-white/65">Earned from paid orders</p>
          </div>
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

      {/* recent orders */}
      <motion.section variants={rise}>
        <div className="mb-3 flex items-end justify-between border-b-2 border-[#00252D] pb-2">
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
                <span className="w-fit rounded-lg bg-[#00252D] px-2.5 py-1 font-mono text-xs font-bold text-[#7BE0F2]">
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