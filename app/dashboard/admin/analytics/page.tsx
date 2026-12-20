"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

function Bars({ rows }: { rows: Array<{ label: string; value: number }> }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (rows.every((row) => row.value === 0)) {
    return <p className="py-10 text-center text-sm text-slate-500">No activity recorded yet.</p>;
  }
  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex justify-between text-xs text-slate-600">
            <span>{row.label}</span>
            <span className="font-semibold tabular-nums">{nf.format(row.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-[#0E7C99]" style={{ width: `${Math.round((row.value / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAnalyticsPage() {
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Analytics<span className="text-[#45C7DF]">.</span></h1>
          <p className="mt-2 text-sm text-slate-500">MongoDB aggregation-backed platform metrics.</p>
        </div>
        <Button variant="outline" className="rounded-xl" onClick={() => setReloadKey((key) => key + 1)} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh
        </Button>
      </div>

      {loading ? <p className="text-sm text-slate-500">Loading analytics…</p> : null}

      {!loading && !data ? (
        <Card className="rounded-2xl border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 p-5 text-red-800">
            <AlertCircle className="h-5 w-5" />Could not load analytics. Try refreshing.
          </CardContent>
        </Card>
      ) : null}

      {data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase text-slate-500">Users</p><p className="mt-2 text-2xl font-extrabold">{nf.format(data.summary.totalUsers)}</p><p className="text-xs text-slate-500">{data.summary.pendingApplications} pending applications</p></CardContent></Card>
            <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase text-slate-500">Sellers</p><p className="mt-2 text-2xl font-extrabold">{nf.format(data.summary.totalSellers)}</p><p className="text-xs text-slate-500">{data.summary.approvedSellers} approved · {data.summary.pendingSellers} pending</p></CardContent></Card>
            <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase text-slate-500">Orders</p><p className="mt-2 text-2xl font-extrabold">{nf.format(data.summary.totalOrders)}</p><p className="text-xs text-slate-500">{nf.format(data.summary.activeListings)} active listings</p></CardContent></Card>
            <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-5"><p className="text-xs font-semibold uppercase text-slate-500">Revenue</p><p className="mt-2 text-2xl font-extrabold">{formatMoney(data.summary.totalRevenue)}</p><p className="text-xs text-slate-500">{nf.format(data.summary.soldListings)} sold listings</p></CardContent></Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="rounded-2xl border-[#E0E9EC]">
              <CardHeader><CardTitle className="text-lg">Listings by month</CardTitle></CardHeader>
              <CardContent><Bars rows={data.monthlyListings.map((row) => ({ label: monthLabel(row.month), value: row.count }))} /></CardContent>
            </Card>
            <Card className="rounded-2xl border-[#E0E9EC]">
              <CardHeader><CardTitle className="text-lg">Orders by month</CardTitle></CardHeader>
              <CardContent><Bars rows={data.monthlyOrders.map((row) => ({ label: monthLabel(row.month), value: row.count }))} /></CardContent>
            </Card>
            <Card className="rounded-2xl border-[#E0E9EC]">
              <CardHeader><CardTitle className="text-lg">Listing status</CardTitle></CardHeader>
              <CardContent><Bars rows={data.listingStatuses.map((row) => ({ label: row.status, value: row.count }))} /></CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-[#E0E9EC]">
              <CardHeader><CardTitle className="text-lg">Popular categories</CardTitle></CardHeader>
              <CardContent><Bars rows={data.popularCategories.map((row) => ({ label: row.name, value: row.count }))} /></CardContent>
            </Card>
            <Card className="rounded-2xl border-[#E0E9EC]">
              <CardHeader><CardTitle className="text-lg">Seller approvals</CardTitle></CardHeader>
              <CardContent>
                {data.approvalTrends.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">No applications reviewed yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.approvalTrends.map((row) => (
                      <div key={row.month} className="flex items-center justify-between rounded-xl border border-[#E0E9EC] px-4 py-3 text-sm">
                        <span className="font-semibold">{monthLabel(row.month)}</span>
                        <span className="space-x-4">
                          <span className="text-emerald-600">{row.approved} approved</span>
                          <span className="text-red-600">{row.rejected} rejected</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
