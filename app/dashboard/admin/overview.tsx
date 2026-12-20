"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    AlertCircle,
    BadgeDollarSign,
    Boxes,
    RefreshCw,
    ShoppingCart,
    Store,
    Users,
    type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchAdminOverview, type AdminOverview } from "@/lib/admin-overview-api";

/* Chart colors use the same cyan and deep teal as the rest of the site. */
const CYAN = "hsl(190 72% 56%)";
const TEAL = "hsl(192 85% 27%)";
const GRID = "hsl(200 20% 90%)";
const AXIS = "hsl(200 12% 40%)";

type Load =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "ready"; data: AdminOverview };

const nf = new Intl.NumberFormat("en-US");
const bdt = new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
});

function monthLabel(key: string) {
    return new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
    });
}

function StatCard({
    icon: Icon,
    label,
    value,
    sub,
    className = "",
}: {
    icon: LucideIcon;
    label: string;
    value: string;
    sub: ReactNode;
    className?: string;
}) {
    return (
        <Card className={`rounded-2xl border-slate-200 shadow-sm ${className}`}>
            <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-600">{label}</p>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(190_72%_56%/0.16)] text-[hsl(192_85%_27%)]">
                        <Icon className="h-5 w-5" />
                    </span>
                </div>
                <p className="text-3xl font-bold tracking-tight tabular-nums text-[hsl(196_52%_12%)]">{value}</p>
                <p className="text-sm text-slate-600">{sub}</p>
            </CardContent>
        </Card>
    );
}

function Skeleton({ className }: { className: string }) {
    return <div aria-hidden className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />;
}

function LoadingState() {
    return (
        <div role="status" aria-live="polite" aria-label="Loading overview" className="grid gap-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-36 lg:col-span-2" />
                ))}
                {[3, 4].map((i) => (
                    <Skeleton key={i} className="h-36 lg:col-span-3" />
                ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
                <Skeleton className="h-96 lg:col-span-2" />
                <Skeleton className="h-96" />
            </div>
            <Skeleton className="h-80" />
            <span className="sr-only">Loading overview…</span>
        </div>
    );
}

function ListingBreakdown({ data }: { data: AdminOverview["listings"] }) {
    const rows = [
        { label: "Active", value: data.active, color: CYAN },
        { label: "Pending", value: data.pending, color: "hsl(40 95% 55%)" },
        { label: "Sold", value: data.sold, color: TEAL },
        { label: "Rejected", value: data.rejected, color: "hsl(0 0% 70%)" },
    ];
    const total = Math.max(data.total, 1);
    return (
        <ul className="grid gap-4">
            {rows.map((r) => {
                const pct = Math.round((r.value / total) * 100);
                return (
                    <li key={r.label}>
                        <div className="mb-1.5 flex items-baseline justify-between text-sm">
                            <span className="font-medium">{r.label}</span>
                            <span className="tabular-nums text-slate-600">
                                {nf.format(r.value)} <span className="text-slate-500">({pct}%)</span>
                            </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: r.color }} />
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

export default function OverviewContent() {
    const [state, setState] = useState<Load>({ status: "loading" });
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        fetchAdminOverview(controller.signal)
            .then((data) => setState({ status: "ready", data }))
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setState({
                    status: "error",
                    message: err instanceof Error ? err.message : "Could not load the overview.",
                });
            });
        return () => controller.abort();
    }, [reloadKey]);

    function reload() {
        setState({ status: "loading" });
        setReloadKey((k) => k + 1);
    }

    const chartData = useMemo(() => {
        if (state.status !== "ready") return [];
        return state.data.monthly.map((m) => ({ ...m, label: monthLabel(m.month) }));
    }, [state]);

    const hasTrendData = chartData.some((m) => m.listings > 0 || m.orders > 0 || m.revenue > 0);

    return (
        <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[hsl(196_52%_12%)] sm:text-3xl">
                        Admin overview
                    </h1>
                    <p className="mt-1 text-slate-600">
                        Platform totals and the last 12 months at a glance.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {state.status === "ready" ? (
                        <p className="text-sm text-slate-500">
                            Updated{" "}
                            {new Date(state.data.generatedAt).toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                            })}
                        </p>
                    ) : null}
                    <Button
                        variant="outline"
                        className="rounded-xl"
                        onClick={reload}
                        disabled={state.status === "loading"}
                    >
                        <RefreshCw className={`h-4 w-4 ${state.status === "loading" ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                </div>
            </header>

            {state.status === "loading" ? <LoadingState /> : null}

            {state.status === "error" ? (
                <Card className="rounded-2xl border-red-200 bg-red-50 shadow-none">
                    <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
                        <AlertCircle className="h-6 w-6 shrink-0 text-red-600" />
                        <div className="flex-1">
                            <p className="font-semibold text-red-900">The overview could not be loaded</p>
                            <p className="text-sm text-red-800">{state.message}</p>
                        </div>
                        <Button onClick={reload} className="rounded-xl">
                            Try again
                        </Button>
                    </CardContent>
                </Card>
            ) : null}

            {state.status === "ready" ? (
                <div className="grid gap-6">
                    {/* Totals */}
                    <section aria-label="Totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                        <StatCard
                            className="lg:col-span-2"
                            icon={Users}
                            label="Total users"
                            value={nf.format(state.data.users.total)}
                            sub={
                                <>
                                    {nf.format(state.data.users.buyers)} buyers
                                    {state.data.users.banned > 0 ? `, ${nf.format(state.data.users.banned)} banned` : ""}
                                </>
                            }
                        />
                        <StatCard
                            className="lg:col-span-2"
                            icon={Store}
                            label="Total sellers"
                            value={nf.format(state.data.sellers.total)}
                            sub={
                                <>
                                    {nf.format(state.data.sellers.approved)} approved,{" "}
                                    {nf.format(state.data.sellers.pending)} pending
                                </>
                            }
                        />
                        <StatCard
                            className="lg:col-span-2"
                            icon={Boxes}
                            label="Total listings"
                            value={nf.format(state.data.listings.total)}
                            sub={
                                <>
                                    {nf.format(state.data.listings.active)} active,{" "}
                                    {nf.format(state.data.listings.pending)} pending,{" "}
                                    {nf.format(state.data.listings.sold)} sold
                                </>
                            }
                        />
                        <StatCard
                            className="lg:col-span-3"
                            icon={ShoppingCart}
                            label="Total orders"
                            value={nf.format(state.data.orders.total)}
                            sub={
                                state.data.orders.total === 0
                                    ? "No orders yet"
                                    : `${nf.format(state.data.orders.byStatus.delivered ?? 0)} delivered, ${nf.format(
                                          state.data.orders.byStatus.pending ?? 0
                                      )} pending`
                            }
                        />
                        <StatCard
                            className="lg:col-span-3"
                            icon={BadgeDollarSign}
                            label="Total revenue"
                            value={bdt.format(state.data.revenue.total)}
                            sub={`From ${nf.format(state.data.revenue.paidPayments)} paid payments`}
                        />
                    </section>

                    {/* Trends */}
                    <section aria-label="Trends" className="grid gap-6 lg:grid-cols-3">
                        <Card className="rounded-2xl border-slate-200 shadow-sm lg:col-span-2">
                            <CardHeader>
                                <CardTitle className="text-xl">Listings and orders by month</CardTitle>
                                <CardDescription>New listings and new orders over the last 12 months.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {hasTrendData ? (
                                    <div className="h-72 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                                                <CartesianGrid stroke={GRID} vertical={false} />
                                                <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} />
                                                <YAxis allowDecimals={false} tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} />
                                                <Tooltip cursor={{ fill: "hsl(190 72% 56% / 0.1)" }} />
                                                <Legend iconType="circle" />
                                                <Bar dataKey="listings" name="Listings" fill={TEAL} radius={[6, 6, 0, 0]} />
                                                <Bar dataKey="orders" name="Orders" fill={CYAN} radius={[6, 6, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <p className="py-16 text-center text-slate-500">
                                        No listings or orders yet. Activity will appear here once the marketplace has data.
                                    </p>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-slate-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-xl">Listing status</CardTitle>
                                <CardDescription>Share of all {nf.format(state.data.listings.total)} listings.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {state.data.listings.total === 0 ? (
                                    <p className="py-10 text-center text-slate-500">No listings yet.</p>
                                ) : (
                                    <ListingBreakdown data={state.data.listings} />
                                )}
                            </CardContent>
                        </Card>
                    </section>

                    <Card className="rounded-2xl border-slate-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-xl">Revenue by month</CardTitle>
                            <CardDescription>Paid payments over the last 12 months, in BDT.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {chartData.some((m) => m.revenue > 0) ? (
                                <div className="h-72 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor={CYAN} stopOpacity={0.35} />
                                                    <stop offset="100%" stopColor={CYAN} stopOpacity={0.02} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid stroke={GRID} vertical={false} />
                                            <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} />
                                            <YAxis
                                                tick={{ fill: AXIS, fontSize: 12 }}
                                                tickLine={false}
                                                axisLine={false}
                                                tickFormatter={(v) => nf.format(Number(v))}
                                                width={64}
                                            />
                                            <Tooltip formatter={(v) => bdt.format(Number(v))} />
                                            <Area
                                                type="monotone"
                                                dataKey="revenue"
                                                name="Revenue"
                                                stroke={TEAL}
                                                strokeWidth={2.5}
                                                fill="url(#revFill)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <p className="py-16 text-center text-slate-500">
                                    No paid payments in the last 12 months.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            ) : null}
        </div>
    );
}