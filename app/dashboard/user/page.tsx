"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CreditCard,
  Heart,
  Package,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  tone: string;
}[] = [
    { label: "Total orders", key: "totalOrders", icon: ShoppingBag, tone: "text-[#159BB5] bg-[#E8F9FC]" },
    { label: "Amount spent", key: "totalSpent", icon: CreditCard, tone: "text-[#B45309] bg-[#FFFBEB]" },
    { label: "Wishlist items", key: "wishlistCount", icon: Heart, tone: "text-[#7C3AED] bg-[#F5F3FF]" },
    { label: "Reviews written", key: "totalReviews", icon: Star, tone: "text-[#047857] bg-[#ECFDF5]" },
  ];

export default function BuyerDashboardPage() {
  const router = useRouter();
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

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading your workspace...</p>;
  }

  const values: Record<StatKey, string | number> = {
    totalOrders: summary?.totalOrders ?? 0,
    totalSpent: formatMoney(summary?.totalSpent ?? 0),
    wishlistCount: summary?.wishlistCount ?? 0,
    totalReviews: summary?.totalReviews ?? 0,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            BUYER OVERVIEW
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Welcome back, {session.user.name.split(" ")[0]}
            <span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            A quick look at your orders, spending, and reviews.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/listings" />}
          className="h-11 rounded-xl bg-[#002F39] px-5 font-semibold text-white hover:bg-[#004653]"
        >
          Browse listings <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, key, icon: Icon, tone }) => (
          <Card key={key} className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#00252D]">
                  {values[key]}
                </p>
              </div>
              <span className={`grid size-11 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="p-5 md:p-6">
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
                      className="flex items-center gap-4 rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] p-3 transition hover:border-[#90E0EF] hover:bg-[#F0FAFC]"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#E8F9FC] text-[#159BB5]">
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
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="p-5 md:p-6">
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
                  <li key={review._id} className="rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] p-3">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-[#24434C]">{review.comment}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(review.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/dashboard/user/orders", label: "Manage orders", icon: ShoppingBag },
          { href: "/dashboard/user/become-seller", label: "Become a seller", icon: Store },
          { href: "/dashboard/user/profile", label: "Edit profile", icon: Heart },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 rounded-xl border border-[#DCE9ED] bg-white px-4 py-4 text-sm font-semibold text-[#24434C] transition hover:border-[#90E0EF] hover:bg-[#F4FBFD]"
          >
            <Icon className="h-5 w-5 text-[#159BB5]" />
            {label}
            <ArrowRight className="ml-auto h-4 w-4 text-[#9CC4CE]" />
          </Link>
        ))}
      </div>
    </div>
  );
}

