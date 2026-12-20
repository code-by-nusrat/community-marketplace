"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  dashboardApi,
  formatDate,
  formatMoney,
  type SellerDashboardSummary,
} from "@/lib/dashboard-api";

export default function SellerDashboardPage() {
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
      <div className="mx-auto max-w-3xl py-14">
        <Card className="rounded-3xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="px-8 py-12 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock3 className="h-8 w-8" />
            </div>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[#00252D]">
              Seller approval pending<span className="text-[#45C7DF]">.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
              Your seller application is under admin review. You can log in and browse the marketplace,
              but listing creation and seller tools unlock after approval.
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/user/become-seller" />}
              className="mt-7 h-11 rounded-xl bg-[#002F39] px-6 text-white hover:bg-[#004653]"
            >
              Check application status <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isApprovedSeller) {
    return (
      <div className="mx-auto max-w-3xl py-14 text-center">
        <Store className="mx-auto h-12 w-12 text-[#9CC4CE]" />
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

  const stats = [
    { label: "Active listings", value: summary?.activeListings ?? 0, icon: Package, tone: "text-[#159BB5] bg-[#E8F9FC]" },
    { label: "Pending listings", value: summary?.pendingListings ?? 0, icon: ClipboardList, tone: "text-[#B45309] bg-[#FFFBEB]" },
    { label: "Sold listings", value: summary?.soldListings ?? 0, icon: Store, tone: "text-[#047857] bg-[#ECFDF5]" },
    { label: "Orders received", value: summary?.totalOrdersReceived ?? 0, icon: ShoppingBag, tone: "text-[#7C3AED] bg-[#F5F3FF]" },
    { label: "Sales revenue", value: formatMoney(summary?.totalSalesRevenue ?? 0), icon: DollarSign, tone: "text-[#047857] bg-[#ECFDF5]" },
    { label: "Pending shipments", value: summary?.pendingShipments ?? 0, icon: Truck, tone: "text-[#B45309] bg-[#FFFBEB]" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            SELLER WORKSPACE
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Welcome back, {user.name?.split(" ")[0] ?? "seller"}
            <span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">Your listings, sales, and shipments at a glance.</p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/seller/listings/create" />}
          className="h-11 rounded-xl bg-[#002F39] px-5 font-semibold text-white hover:bg-[#004653]"
        >
          Create listing <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-extrabold text-[#00252D]">{value}</p>
              </div>
              <span className={`grid size-11 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#00252D]">Recent orders</h2>
              <p className="mt-1 text-xs text-slate-500">Orders placed for your listings</p>
            </div>
            <Link href="/dashboard/seller/sales" className="text-xs font-bold text-[#087F98] hover:underline">
              View all
            </Link>
          </div>

          {!summary || summary.recentOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-[#9CC4CE]" />
              <p className="mt-3 text-sm font-medium text-[#24434C]">No orders yet</p>
              <p className="mt-1 text-xs text-slate-500">Orders for your listings will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[#E6F0F3] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3 font-bold">Order</th>
                    <th className="py-3 font-bold">Listing</th>
                    <th className="py-3 font-bold">Amount</th>
                    <th className="py-3 font-bold">Payment</th>
                    <th className="py-3 font-bold">Status</th>
                    <th className="py-3 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-[#EFF5F7] last:border-0">
                      <td className="py-3 font-mono text-xs text-[#0E7C99]">#{order._id.slice(-8)}</td>
                      <td className="py-3 font-semibold text-[#00252D]">{order.listingTitle}</td>
                      <td className="py-3 font-bold">{formatMoney(order.amount)}</td>
                      <td className="py-3"><StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} /></td>
                      <td className="py-3"><StatusBadge value={order.status} tone={orderStatusTone(order.status)} /></td>
                      <td className="py-3 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
