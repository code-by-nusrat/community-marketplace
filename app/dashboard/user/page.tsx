"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CreditCard,
  Heart,
  Package,
  ShoppingBag,
  Star,
  Sparkles,
  Store,
  Truck,
  UserRound,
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
import { Button } from "@/components/ui/button";
import {
  dashboardApi,
  formatDate,
  formatMoney,
  type DashboardSummary,
} from "@/lib/dashboard-api";
import { authClient } from "@/lib/auth-client";

type StatKey = "totalOrders" | "totalSpent" | "wishlistCount" | "totalReviews";

const stats: {
  label: string;
  key: StatKey;
  icon: typeof ShoppingBag;
  card: string;
  badge: string;
}[] = [
  { label: "Total orders", key: "totalOrders", icon: ShoppingBag, card: "from-[#DDF6FB] border-[#B9E8F0]", badge: "bg-[#0096C7]" },
  { label: "Amount spent", key: "totalSpent", icon: CreditCard, card: "from-amber-100 border-amber-200", badge: "bg-amber-500" },
  { label: "Wishlist items", key: "wishlistCount", icon: Heart, card: "from-pink-100 border-pink-200", badge: "bg-pink-500" },
  { label: "Reviews written", key: "totalReviews", icon: Star, card: "from-violet-100 border-violet-200", badge: "bg-violet-500" },
];

/* A number that counts up when it appears. */
function CountUp({ value, format = String }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.2,
      ease: "easeOut",
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <>{format(shown)}</>;
}

/* White card that rises into view, with a coloured ribbon on top. */
function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white p-5 shadow-sm md:p-6 ${className}`}
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-[#48CAE4] via-violet-400 to-amber-300" />
      {children}
    </motion.section>
  );
}

const steps = ["Placed", "Paid", "Shipped", "Delivered"];

export default function UserDashboardPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { data: session, isPending } = authClient.useSession();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?next=/dashboard/user");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    dashboardApi
      .summary()
      .then((data) => {
        if (!cancelled) setSummary(data.summary);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load your dashboard.");
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  const monthlyOrders = useMemo(
    () => (summary?.monthlyOrders ?? []).map((m) => ({ ...m, label: m.month.slice(5) })),
    [summary],
  );

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading your workspace...</p>;
  }

  const values: Record<StatKey, number> = {
    totalOrders: summary?.totalOrders ?? 0,
    totalSpent: summary?.totalSpent ?? 0,
    wishlistCount: summary?.wishlistCount ?? 0,
    totalReviews: summary?.totalReviews ?? 0,
  };

  const latest = summary?.recentOrders[0];
  const closed = latest?.status === "cancelled" || latest?.status === "refunded";
  const step =
    latest?.status === "delivered" ? 3 : latest?.status === "shipped" ? 2 : latest?.paymentStatus === "paid" ? 1 : 0;

  const statusDist = summary?.orderStatusDistribution ?? [];
  const topCategories = (summary?.topCategories ?? []).slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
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
        <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_1.1fr]">
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
              <Sparkles className="size-3.5 text-amber-500" aria-hidden /> USER OVERVIEW
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Hi,{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">{session.user.name.split(" ")[0]}</span>{" "}
              <motion.span
                aria-hidden
                className="inline-block origin-bottom-right"
                animate={reduce ? undefined : { rotate: [0, 18, -8, 18, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2 }}
              >
                👋
              </motion.span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">A quick look at your orders, spending, and reviews.</p>
            <Button
              nativeButton={false}
              render={<Link href="/listings" />}
              className="mt-5 h-11 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white shadow-lg shadow-[#48CAE4]/40 hover:brightness-110"
            >
              Browse listings <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>

          {latest && !closed && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 24, rotate: 3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              whileHover={reduce ? undefined : { y: -6, rotate: -1 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
            >
              <Link href={`/dashboard/user/orders/${latest._id}`} className="block rounded-3xl rounded-tr-none border-2 border-dashed border-[#48CAE4] bg-white p-5 text-[#00252D] shadow-xl shadow-[#48CAE4]/20">
                <p className="text-[11px] font-bold tracking-widest text-[#0E7C99] uppercase">Latest order</p>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <p className="truncate text-lg font-extrabold">{latest.listingTitle}</p>
                  <p className="shrink-0 font-black">{formatMoney(latest.amount)}</p>
                </div>

                {/* the truck drives to the current step */}
                <div aria-hidden className="relative mx-[12.5%] mt-6 h-2 rounded-full bg-[#E6F4F8]">
                  <motion.div
                    className="h-full rounded-full bg-linear-to-r from-[#0096C7] to-emerald-400"
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${(step / 3) * 100}%` }}
                    transition={{ duration: 1.2, ease: "easeInOut", delay: 0.3 }}
                  />
                  <motion.span
                    className="absolute -top-3.5 -ml-4 grid size-9 place-items-center rounded-full bg-[#0096C7] text-white shadow-md ring-4 ring-white"
                    initial={reduce ? false : { left: "0%" }}
                    animate={{ left: `${(step / 3) * 100}%` }}
                    transition={{ duration: 1.2, ease: "easeInOut", delay: 0.3 }}
                  >
                    <Truck className="size-4" />
                  </motion.span>
                </div>
                <ol aria-label="Order progress" className="mt-4 grid grid-cols-4 text-center">
                  {steps.map((label, i) => (
                    <li key={label} aria-current={i === step ? "step" : undefined} className={`text-[11px] font-bold ${i <= step ? "text-[#00252D]" : "text-slate-400"}`}>
                      {label}
                    </li>
                  ))}
                </ol>
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, key, icon: Icon, card, badge }, i) => (
          <motion.div
            key={key}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={reduce ? undefined : { y: -6 }}
            transition={{ type: "spring", stiffness: 220, damping: 16, delay: reduce ? 0 : i * 0.08 }}
            className={`relative overflow-hidden rounded-3xl border bg-linear-to-br to-white p-5 shadow-sm ${card}`}
          >
            <Icon aria-hidden className="absolute -right-4 -bottom-5 size-24 -rotate-12 text-[#00252D]/5" />
            <span className={`grid size-11 place-items-center rounded-2xl rounded-tr-none text-white shadow ${badge}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <p className="mt-3 text-xs font-bold tracking-wider text-slate-500 uppercase">{label}</p>
            <p className="mt-1 text-3xl font-black tracking-tight text-[#00252D] tabular-nums">
              <CountUp value={values[key]} format={key === "totalSpent" ? formatMoney : String} />
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel>
            <h2 className="text-lg font-bold text-[#00252D]">My order trends</h2>
            <p className="mt-1 text-xs text-slate-500">Monthly orders and spending (from aggregation)</p>
            {monthlyOrders.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No order trend data yet.</p>
            ) : (
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyOrders} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F6" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#6B818A" />
                    <YAxis yAxisId="left" allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6B818A" />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} stroke="#6B818A" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="count" name="Orders" stroke="#0096C7" strokeWidth={2.5} dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="spent" name="Spent (BDT)" stroke="#F59E0B" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>

        <div className="space-y-6">
          <Panel>
              <h2 className="text-base font-bold text-[#00252D]">Order status distribution</h2>
              {statusDist.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No orders yet.</p>
              ) : (
                <div className="mt-3 h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusDist} layout="vertical" margin={{ left: 8, right: 8, top: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EEF4F6" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                      <YAxis type="category" dataKey="status" tick={{ fontSize: 12 }} width={72} />
                      <Tooltip />
                      <Bar dataKey="count" name="Orders" fill="#48CAE4" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>
          <Panel>
              <h2 className="text-base font-bold text-[#00252D]">Top categories</h2>
              <p className="mt-1 text-xs text-slate-500">Most frequently purchased</p>
              {topCategories.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">No category data yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {topCategories.map((c) => {
                    const max = Math.max(1, ...topCategories.map((x) => x.count));
                    return (
                      <li key={c.categoryId ?? c.name}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-[#00252D]">{c.name}</span>
                          <span className="tabular-nums text-slate-500">{c.count}</span>
                        </div>
                        <div className="mt-1 h-2 rounded-full bg-[#EEF4F6]">
                          <motion.div
                            className="h-full rounded-full bg-linear-to-r from-[#0096C7] via-violet-400 to-pink-400"
                            initial={reduce ? false : { width: 0 }}
                            whileInView={{ width: `${(c.count / max) * 100}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#00252D]">Recent orders</h2>
                <p className="mt-1 text-xs text-slate-500">Your latest purchases</p>
              </div>
              <Link href="/dashboard/user/orders" className="text-xs font-bold text-[#087F98] hover:underline">
                View all
              </Link>
            </div>

            {!summary || summary.recentOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
                <Package className="mx-auto h-8 w-8 text-[#9CC4CE]" />
                <p className="mt-3 text-sm font-medium text-[#24434C]">No orders yet</p>
                <p className="mt-1 text-xs text-slate-500">Orders you place will appear here.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {summary.recentOrders.map((order) => (
                  <li key={order._id}>
                    <Link
                      href={`/dashboard/user/orders/${order._id}`}
                      className="flex items-center gap-4 rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] p-3 transition hover:translate-x-1 hover:border-[#90E0EF] hover:bg-[#F0FAFC]"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-linear-to-br from-[#0096C7] to-[#48CAE4] text-white">
                        <Package className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[#00252D]">
                          {order.listingTitle}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {formatDate(order.createdAt)} · {formatMoney(order.amount)}
                        </span>
                      </span>
                      <span className="hidden sm:block">
                        <StatusBadge value={order.status} tone={orderStatusTone(order.status)} />
                      </span>
                      <span className="hidden md:block">
                        <StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} />
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#159BB5]" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

        <Panel>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#00252D]">Recent reviews</h2>
                <p className="mt-1 text-xs text-slate-500">Feedback you have shared</p>
              </div>
              <Link href="/dashboard/user/reviews" className="text-xs font-bold text-[#087F98] hover:underline">
                View all
              </Link>
            </div>

            {!summary || summary.recentReviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
                <Star className="mx-auto h-8 w-8 text-[#9CC4CE]" />
                <p className="mt-3 text-sm font-medium text-[#24434C]">No reviews yet</p>
                <p className="mt-1 text-xs text-slate-500">Review delivered orders to build trust.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {summary.recentReviews.map((review) => (
                  <li key={review._id} className="rounded-2xl rounded-tr-none border-l-4 border-l-amber-400 bg-amber-50 p-3">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm [overflow-wrap:anywhere] text-[#24434C]">{review.comment}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(review.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/dashboard/user/orders", label: "Manage orders", icon: ShoppingBag, tone: "border-sky-200 bg-sky-50", badge: "bg-[#0096C7]" },
          { href: "/dashboard/user/become-seller", label: "Become a seller", icon: Store, tone: "border-emerald-200 bg-emerald-50", badge: "bg-emerald-500" },
          { href: "/dashboard/user/profile", label: "Edit profile", icon: UserRound, tone: "border-violet-200 bg-violet-50", badge: "bg-violet-500" },
        ].map(({ href, label, icon: Icon, tone, badge }) => (
          <Link
            key={href}
            href={href}
            className={`group flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-sm font-bold text-[#00252D] transition hover:-translate-y-1 hover:shadow-md ${tone}`}
          >
            <span className={`grid size-10 place-items-center rounded-xl text-white ${badge}`}>
              <Icon className="h-5 w-5" />
            </span>
            {label}
            <ArrowRight className="ml-auto h-4 w-4 text-slate-400 transition group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </div>
  );
}