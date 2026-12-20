"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type Variants } from "framer-motion";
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
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchAdminOverview, type AdminOverview } from "@/lib/admin-overview-api";

/* Light, flat "ledger" layout: numbers on the left, charts on the right. */
const CYAN = "#22B8D6";
const INK = "#00252D";
const VIOLET = "#7C5CFA";
const CORAL = "#FF7A59";
const GRID = "#E8EFF1";
const AXIS = "#6B818A";

type Load =
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "ready"; data: AdminOverview };

const nf = new Intl.NumberFormat("en-US");
const bdt = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 });

function monthLabel(key: string) {
    return new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
    });
}

const list: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const slide: Variants = {
    hidden: { opacity: 0, x: -24 },
    show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
};
const fade: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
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
        const controls = animate(mv, value, { duration: 1.2, ease: "easeOut" });
        return () => controls.stop();
    }, [value, reduce, mv]);
    return <motion.span>{text}</motion.span>;
}

function LedgerRow({
    color,
    label,
    value,
    sub,
    share,
}: {
    color: string;
    label: string;
    value: number;
    sub: ReactNode;
    share: number;
}) {
    return (
        <motion.li variants={slide} className="group relative border-b border-[#E3ECEF] py-5 pl-5">
            <span aria-hidden className="absolute top-5 bottom-5 left-0 w-1 rounded-full" style={{ background: color }} />
            <div className="flex items-baseline justify-between gap-4">
                <p className="text-xs font-bold tracking-[0.16em] text-slate-500 uppercase">{label}</p>
                <p className="text-4xl font-black tracking-tight tabular-nums transition-transform duration-300 group-hover:-translate-x-1" style={{ color: INK }}>
                    <CountUp value={value} />
                </p>
            </div>
            <p className="mt-1 text-sm text-slate-600">{sub}</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#EEF4F6]">
                <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(share, 3)}%` }}
                    transition={{ duration: 0.9, delay: 0.3, ease: "easeOut" }}
                />
            </div>
        </motion.li>
    );
}

function Heading({ children, note }: { children: ReactNode; note: string }) {
    return (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#00252D] pb-2">
            <h2 className="text-lg font-extrabold text-[#00252D]">{children}</h2>
            <p className="text-xs text-slate-500">{note}</p>
        </div>
    );
}

function LoadingState() {
    return (
        <div role="status" aria-live="polite" aria-label="Loading overview" className="grid gap-8 lg:grid-cols-[360px_1fr]">
            <div className="space-y-4">
                {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200/70" />
                ))}
            </div>
            <div className="space-y-6">
                <div className="h-80 animate-pulse rounded-xl bg-slate-200/70" />
                <div className="h-64 animate-pulse rounded-xl bg-slate-200/70" />
            </div>
            <span className="sr-only">Loading overview…</span>
        </div>
    );
}

const tooltipStyle = {
    borderRadius: 10,
    border: "1px solid #E0E9EC",
    boxShadow: "0 6px 18px rgba(0,37,45,0.1)",
    fontSize: 13,
};

const LISTING_COLORS = {
    Active: CYAN,
    Pending: "#F5A524",
    Sold: "#17B26A",
    Rejected: "#F04438",
};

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

    const hasTrendData = chartData.some((m) => m.listings > 0 || m.orders > 0);
    const hasRevenue = chartData.some((m) => m.revenue > 0);

    return (
        <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold tracking-[0.2em] text-[#149BB5]">THE LEDGER</p>
                    <h1 className="mt-2 text-3xl font-black tracking-tight text-[#00252D] sm:text-5xl">
                        Admin overview<span style={{ color: CORAL }}>.</span>
                    </h1>
                    <p className="mt-2 text-slate-600">Every total, and the last 12 months, on one page.</p>
                </div>
                <div className="flex items-center gap-3">
                    {state.status === "ready" ? (
                        <p className="text-sm text-slate-500">
                            Updated{" "}
                            {new Date(state.data.generatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                        </p>
                    ) : null}
                    <Button
                        variant="outline"
                        className="rounded-full border-[#00252D] px-5 text-[#00252D] hover:bg-[#00252D] hover:text-white"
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
                <div className="flex flex-col items-start gap-4 rounded-xl border-l-4 border-red-500 bg-red-50 p-6 sm:flex-row sm:items-center">
                    <AlertCircle className="h-6 w-6 shrink-0 text-red-600" />
                    <div className="flex-1">
                        <p className="font-semibold text-red-900">The overview could not be loaded</p>
                        <p className="text-sm text-red-800">{state.message}</p>
                    </div>
                    <Button onClick={reload} className="rounded-full">
                        Try again
                    </Button>
                </div>
            ) : null}

            {state.status === "ready" ? (
                <div className="grid gap-10 lg:grid-cols-[360px_1fr] lg:gap-14">
                    {/* LEFT: the ledger of totals */}
                    <aside className="lg:sticky lg:top-6 lg:self-start">
                        <motion.div variants={fade} initial="hidden" animate="show" className="mb-2">
                            <p className="text-xs font-bold tracking-[0.2em] text-slate-500">TOTAL REVENUE</p>
                            <p className="mt-1 bg-linear-to-r from-[#22B8D6] via-[#7C5CFA] to-[#FF7A59] bg-clip-text text-5xl font-black tracking-tight text-transparent tabular-nums">
                                <CountUp value={state.data.revenue.total} format={(n) => bdt.format(n)} />
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                                From {nf.format(state.data.revenue.paidPayments)} paid payments
                            </p>
                        </motion.div>

                        <motion.ul variants={list} initial="hidden" animate="show" className="mt-4 border-t border-[#E3ECEF]">
                            <LedgerRow
                                color={CYAN}
                                label="Users"
                                value={state.data.users.total}
                                share={100}
                                sub={
                                    <>
                                        {nf.format(state.data.users.buyers)} buyers
                                        {state.data.users.banned > 0 ? `, ${nf.format(state.data.users.banned)} banned` : ""}
                                    </>
                                }
                            />
                            <LedgerRow
                                color={CORAL}
                                label="Sellers"
                                value={state.data.sellers.total}
                                share={state.data.users.total ? (state.data.sellers.total / state.data.users.total) * 100 : 0}
                                sub={
                                    <>
                                        {nf.format(state.data.sellers.approved)} approved, {nf.format(state.data.sellers.pending)} pending
                                    </>
                                }
                            />
                            <LedgerRow
                                color="#17B26A"
                                label="Listings"
                                value={state.data.listings.total}
                                share={state.data.listings.total ? (state.data.listings.active / state.data.listings.total) * 100 : 0}
                                sub={
                                    <>
                                        {nf.format(state.data.listings.active)} active, {nf.format(state.data.listings.pending)} pending,{" "}
                                        {nf.format(state.data.listings.sold)} sold
                                    </>
                                }
                            />
                            <LedgerRow
                                color={VIOLET}
                                label="Orders"
                                value={state.data.orders.total}
                                share={
                                    state.data.orders.total
                                        ? ((state.data.orders.byStatus.delivered ?? 0) / state.data.orders.total) * 100
                                        : 0
                                }
                                sub={
                                    state.data.orders.total === 0
                                        ? "No orders yet"
                                        : `${nf.format(state.data.orders.byStatus.delivered ?? 0)} delivered, ${nf.format(
                                              state.data.orders.byStatus.pending ?? 0
                                          )} pending`
                                }
                            />
                        </motion.ul>
                    </aside>

                    {/* RIGHT: charts, open on the page */}
                    <motion.div variants={list} initial="hidden" animate="show" className="min-w-0 space-y-12">
                        <motion.section variants={fade} aria-label="Listings and orders by month">
                            <Heading note="New listings and orders, last 12 months">Listings vs orders</Heading>
                            {hasTrendData ? (
                                <div className="h-72 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={3}>
                                            <CartesianGrid stroke={GRID} vertical={false} />
                                            <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} />
                                            <YAxis allowDecimals={false} tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} />
                                            <Tooltip cursor={{ fill: "rgba(34,184,214,0.08)" }} contentStyle={tooltipStyle} />
                                            <Legend iconType="circle" />
                                            <Bar dataKey="listings" name="Listings" fill={CYAN} radius={[5, 5, 0, 0]} animationDuration={900} />
                                            <Bar dataKey="orders" name="Orders" fill={VIOLET} radius={[5, 5, 0, 0]} animationDuration={900} animationBegin={150} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <p className="py-14 text-center text-slate-500">
                                    No listings or orders yet. Activity will appear here once the marketplace has data.
                                </p>
                            )}
                        </motion.section>

                        <motion.section variants={fade} aria-label="Revenue by month">
                            <Heading note="Paid payments, in BDT">Revenue by month</Heading>
                            {hasRevenue ? (
                                <div className="h-64 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="ledgerRev" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor={CORAL} stopOpacity={0.35} />
                                                    <stop offset="100%" stopColor={CORAL} stopOpacity={0} />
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
                                            <Tooltip contentStyle={tooltipStyle} formatter={(v) => bdt.format(Number(v))} />
                                            <Area type="monotone" dataKey="revenue" name="Revenue" stroke={CORAL} strokeWidth={3} fill="url(#ledgerRev)" animationDuration={1300} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <p className="py-14 text-center text-slate-500">No paid payments in the last 12 months.</p>
                            )}
                        </motion.section>

                        <motion.section variants={fade} aria-label="Listing status">
                            <Heading note={`All ${nf.format(state.data.listings.total)} listings`}>Listing status</Heading>
                            {state.data.listings.total === 0 ? (
                                <p className="py-8 text-center text-slate-500">No listings yet.</p>
                            ) : (
                                (() => {
                                    const d = state.data.listings;
                                    const rows = [
                                        { label: "Active", value: d.active, color: LISTING_COLORS.Active },
                                        { label: "Pending", value: d.pending, color: LISTING_COLORS.Pending },
                                        { label: "Sold", value: d.sold, color: LISTING_COLORS.Sold },
                                        { label: "Rejected", value: d.rejected, color: LISTING_COLORS.Rejected },
                                    ];
                                    const total = Math.max(d.total, 1);
                                    return (
                                        <>
                                            <div className="flex h-5 w-full overflow-hidden rounded-full bg-[#EEF4F6]">
                                                {rows.map((row, i) => (
                                                    <motion.div
                                                        key={row.label}
                                                        className="h-full"
                                                        style={{ background: row.color }}
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${(row.value / total) * 100}%` }}
                                                        transition={{ duration: 0.8, delay: 0.2 + i * 0.1, ease: "easeOut" }}
                                                    />
                                                ))}
                                            </div>
                                            <dl className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-4">
                                                {rows.map((row) => (
                                                    <div key={row.label}>
                                                        <dt className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: row.color }} />
                                                            {row.label}
                                                        </dt>
                                                        <dd className="mt-1 text-3xl font-black tabular-nums" style={{ color: INK }}>
                                                            <CountUp value={row.value} />
                                                            <span className="ml-1.5 text-sm font-semibold text-slate-400">
                                                                {Math.round((row.value / total) * 100)}%
                                                            </span>
                                                        </dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </>
                                    );
                                })()
                            )}
                        </motion.section>
                    </motion.div>
                </div>
            ) : null}
        </div>
    );
}