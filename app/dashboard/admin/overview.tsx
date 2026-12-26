
"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
    animate,
    motion,
    useMotionValue,
    useReducedMotion,
    useTransform,
    type Variants,
} from "framer-motion";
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
    Activity,
    AlertCircle,
    ArrowUpRight,
    BarChart3,
    CheckCircle2,
    Clock3,
    Layers3,
    Package,
    RefreshCw,
    ShoppingBag,
    Sparkles,
    Store,
    Users,
    Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    fetchAdminOverview,
    type AdminOverview,
} from "@/lib/admin-overview-api";

/* =========================================================
   BECHEDAW THEME
========================================================= */

const CYAN = "#22B8D6";
const INK = "#002F39";
const VIOLET = "#8055E8";
const CORAL = "#F58A55";
const GREEN = "#12A879";
const GRID = "#E7F0F3";
const AXIS = "#78909A";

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

/* =========================================================
   ANIMATION VARIANTS
========================================================= */

const containerVariants: Variants = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.09,
            delayChildren: 0.08,
        },
    },
};

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 24 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: "easeOut" },
    },
};

const fadeLeft: Variants = {
    hidden: { opacity: 0, x: -25 },
    show: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.55, ease: "easeOut" },
    },
};

const tooltipStyle = {
    borderRadius: 14,
    border: "1px solid #DDECEF",
    boxShadow: "0 12px 35px rgba(0,47,57,0.12)",
    background: "#FFFFFF",
    fontSize: 13,
    padding: 10,
};

const LISTING_COLORS = {
    Active: CYAN,
    Pending: "#F5A524",
    Sold: GREEN,
    Rejected: "#F04438",
};

/* =========================================================
   COUNT UP
========================================================= */

function CountUp({
    value,
    format = (n: number) => nf.format(n),
}: {
    value: number;
    format?: (n: number) => string;
}) {
    const reduce = useReducedMotion();
    const mv = useMotionValue(reduce ? value : 0);
    const text = useTransform(mv, (v) => format(Math.round(v)));

    useEffect(() => {
        if (reduce) {
            mv.set(value);
            return;
        }

        const controls = animate(mv, value, {
            duration: 1.3,
            ease: "easeOut",
        });

        return () => controls.stop();
    }, [value, reduce, mv]);

    return <motion.span>{text}</motion.span>;
}

/* =========================================================
   DECORATIVE BACKGROUND
========================================================= */

function FloatingDecoration() {
    const reduce = useReducedMotion();

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
                animate={
                    reduce
                        ? undefined
                        : { y: [0, -15, 0], x: [0, 8, 0] }
                }
                transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#48CAE4]/20 blur-3xl"
            />

            <motion.div
                animate={
                    reduce
                        ? undefined
                        : { y: [0, 18, 0], x: [0, -10, 0] }
                }
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-violet-300/20 blur-3xl"
            />

            <motion.div
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{
                    duration: 35,
                    repeat: Infinity,
                    ease: "linear",
                }}
                className="absolute right-[20%] top-12 h-20 w-20 rounded-[24px] border border-white/60"
            />

            <motion.div
                animate={reduce ? undefined : { y: [0, -12, 0] }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute bottom-12 right-[10%] hidden h-12 w-12 rotate-12 rounded-2xl bg-white/40 shadow-lg backdrop-blur sm:block"
            />
        </div>
    );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
    label,
    value,
    description,
    icon: Icon,
    gradient,
    iconBg,
    format,
    index,
}: {
    label: string;
    value: number;
    description: string;
    icon: typeof Users;
    gradient: string;
    iconBg: string;
    format?: (n: number) => string;
    index: number;
}) {
    const reduce = useReducedMotion();

    return (
        <motion.article
            variants={fadeUp}
            custom={index}
            whileHover={reduce ? undefined : { y: -7, scale: 1.015 }}
            className="group relative overflow-hidden rounded-3xl border border-[#DDECEF] bg-white p-5 shadow-[0_5px_25px_rgba(0,47,57,0.045)] transition-shadow duration-300 hover:shadow-[0_16px_35px_rgba(0,47,57,0.10)] sm:p-6"
        >
            <div
                className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${gradient}`}
            />

            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#EAF9FC] opacity-70 transition-transform duration-500 group-hover:scale-150" />

            <div className="relative flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-bold tracking-[0.15em] text-slate-500 uppercase">
                        {label}
                    </p>

                    <p className="mt-4 text-3xl font-black tracking-tight text-[#002F39] tabular-nums sm:text-4xl">
                        <CountUp value={value} format={format} />
                    </p>

                    <p className="mt-2 text-xs font-medium text-slate-500">
                        {description}
                    </p>
                </div>

                <motion.div
                    whileHover={reduce ? undefined : { rotate: 10, scale: 1.1 }}
                    className={`relative grid size-12 shrink-0 place-items-center rounded-2xl ${iconBg} shadow-sm sm:size-14`}
                >
                    <Icon className="size-6" />
                </motion.div>
            </div>

            <div className="relative mt-5 flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <motion.span
                        initial={{ width: 0 }}
                        animate={{ width: "75%" }}
                        transition={{ duration: 1.2, delay: index * 0.12 }}
                        className={`block h-full rounded-full bg-gradient-to-r ${gradient}`}
                    />
                </span>
                <ArrowUpRight className="size-4 text-[#22B8D6]" />
            </div>
        </motion.article>
    );
}

/* =========================================================
   LEDGER ROW
========================================================= */

function LedgerRow({
    color,
    label,
    value,
    sub,
    share,
    icon: Icon,
}: {
    color: string;
    label: string;
    value: number;
    sub: ReactNode;
    share: number;
    icon: typeof Users;
}) {
    return (
        <motion.li
            variants={fadeLeft}
            className="group relative flex gap-4 border-b border-[#E8F0F2] py-5 last:border-0"
        >
            <div
                className="grid size-11 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110"
                style={{
                    backgroundColor: `${color}15`,
                    color,
                }}
            >
                <Icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-extrabold tracking-[0.12em] text-slate-500 uppercase">
                        {label}
                    </p>

                    <p className="text-2xl font-black tracking-tight text-[#002F39] tabular-nums">
                        <CountUp value={value} />
                    </p>
                </div>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                    {sub}
                </p>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEF4F6]">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(share, 3)}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: color }}
                    />
                </div>
            </div>
        </motion.li>
    );
}

/* =========================================================
   SECTION HEADING
========================================================= */

function Heading({
    children,
    note,
    icon: Icon,
}: {
    children: ReactNode;
    note: string;
    icon: typeof BarChart3;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-[#E5F8FC] text-[#0786A0]">
                    <Icon className="size-5" />
                </div>

                <div>
                    <h2 className="text-base font-black text-[#002F39] sm:text-lg">
                        {children}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">{note}</p>
                </div>
            </div>

            <span className="rounded-full border border-[#DCEEF2] bg-[#F4FCFD] px-3 py-1 text-[10px] font-bold tracking-wider text-[#0786A0] uppercase">
                Analytics
            </span>
        </div>
    );
}

/* =========================================================
   LOADING STATE
========================================================= */

function LoadingState() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading overview"
            className="space-y-7"
        >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-40 animate-pulse rounded-3xl bg-white shadow-sm"
                    />
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[0.85fr_1.5fr]">
                <div className="h-[420px] animate-pulse rounded-3xl bg-white" />
                <div className="space-y-6">
                    <div className="h-80 animate-pulse rounded-3xl bg-white" />
                    <div className="h-64 animate-pulse rounded-3xl bg-white" />
                </div>
            </div>

            <span className="sr-only">Loading overview…</span>
        </div>
    );
}

/* =========================================================
   MAIN ADMIN OVERVIEW
========================================================= */

export default function OverviewContent() {
    const [state, setState] = useState<Load>({ status: "loading" });
    const [reloadKey, setReloadKey] = useState(0);

    const reduce = useReducedMotion();

    useEffect(() => {
        const controller = new AbortController();

        fetchAdminOverview(controller.signal)
            .then((data) => setState({ status: "ready", data }))
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;

                setState({
                    status: "error",
                    message:
                        err instanceof Error
                            ? err.message
                            : "Could not load the overview.",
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

        return state.data.monthly.map((m) => ({
            ...m,
            label: monthLabel(m.month),
        }));
    }, [state]);

    const hasTrendData = chartData.some(
        (m) => m.listings > 0 || m.orders > 0,
    );

    const hasRevenue = chartData.some((m) => m.revenue > 0);

    return (
        <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-12">
            {/* =================================================
                HERO
            ================================================= */}

            <motion.header
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative isolate overflow-hidden rounded-[30px] border border-[#CFEFF4] bg-gradient-to-br from-[#DFF8FC] via-[#F2FCFD] to-[#FFF3E7] p-6 shadow-[0_12px_40px_rgba(0,47,57,0.05)] sm:p-9 lg:p-10"
            >
                <FloatingDecoration />

                <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                    <div className="max-w-2xl">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-4 py-2 text-[11px] font-black tracking-[0.17em] text-[#0786A0] shadow-sm backdrop-blur">
                            <Sparkles className="size-4 text-[#F59E0B]" />
                            BECHEDAW · ADMIN CENTER
                        </div>

                        <h1 className="text-4xl leading-[1.08] font-black tracking-tight text-[#002F39] sm:text-5xl lg:text-6xl">
                            Your marketplace
                            <br />
                            <span className="bg-gradient-to-r from-[#0096C7] via-[#8055E8] to-[#F58A55] bg-clip-text text-transparent">
                                at a glance.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-[#49636D] sm:text-base">
                            Track your marketplace performance, monitor activity,
                            and explore your business insights — all in one place.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-xs font-bold text-[#087F98] shadow-sm">
                                <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                                Marketplace analytics
                            </span>

                            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-xs font-bold text-[#526D76] shadow-sm">
                                <Activity className="size-3.5 text-violet-500" />
                                Last 12 months
                            </span>
                        </div>
                    </div>

                    <div className="relative flex items-center justify-center lg:pr-8">
                        <motion.div
                            animate={
                                reduce
                                    ? undefined
                                    : { y: [0, -10, 0], rotate: [0, 2, 0] }
                            }
                            transition={{
                                duration: 5,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="relative grid size-40 place-items-center rounded-[38px] border border-white/80 bg-white/60 shadow-[0_20px_50px_rgba(0,150,199,0.12)] backdrop-blur-xl sm:size-52"
                        >
                            <div className="absolute inset-4 rounded-[30px] bg-gradient-to-br from-[#48CAE4]/20 to-violet-300/20" />

                            <div className="relative grid size-24 place-items-center rounded-[28px] bg-gradient-to-br from-[#0096C7] to-[#48CAE4] text-white shadow-xl shadow-cyan-500/25 sm:size-28">
                                <BarChart3 className="size-12 sm:size-14" />
                            </div>

                            <motion.div
                                animate={reduce ? undefined : { rotate: 360 }}
                                transition={{
                                    duration: 20,
                                    repeat: Infinity,
                                    ease: "linear",
                                }}
                                className="absolute inset-2 rounded-[34px] border border-dashed border-[#48CAE4]/60"
                            />
                        </motion.div>

                        <motion.div
                            animate={reduce ? undefined : { y: [0, -8, 0] }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                            }}
                            className="absolute -left-3 top-5 grid size-12 place-items-center rounded-2xl bg-white text-[#0096C7] shadow-lg sm:-left-8"
                        >
                            <Users className="size-6" />
                        </motion.div>

                        <motion.div
                            animate={reduce ? undefined : { y: [0, 8, 0] }}
                            transition={{
                                duration: 3.5,
                                repeat: Infinity,
                            }}
                            className="absolute -right-2 bottom-5 grid size-12 place-items-center rounded-2xl bg-white text-violet-500 shadow-lg sm:-right-5"
                        >
                            <ShoppingBag className="size-6" />
                        </motion.div>
                    </div>
                </div>

                <div className="relative mt-8 h-1.5 overflow-hidden rounded-full bg-white/70">
                    <motion.div
                        initial={reduce ? false : { width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-[#22B8D6] via-violet-400 to-[#F58A55]"
                    />
                </div>
            </motion.header>

            {/* =================================================
                LOADING
            ================================================= */}

            {state.status === "loading" ? <LoadingState /> : null}

            {/* =================================================
                ERROR
            ================================================= */}

            {state.status === "error" ? (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-start gap-4 rounded-3xl border border-red-200 bg-gradient-to-r from-red-50 to-orange-50 p-6 sm:flex-row sm:items-center"
                >
                    <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-red-100 text-red-600">
                        <AlertCircle className="size-6" />
                    </div>

                    <div className="flex-1">
                        <p className="font-bold text-red-900">
                            The overview could not be loaded
                        </p>
                        <p className="mt-1 text-sm text-red-700">
                            {state.message}
                        </p>
                    </div>

                    <Button
                        onClick={reload}
                        className="rounded-xl bg-[#002F39] px-5 text-white hover:bg-[#087F98]"
                    >
                        Try again
                    </Button>
                </motion.div>
            ) : null}

            {/* =================================================
                DASHBOARD CONTENT
            ================================================= */}

            {state.status === "ready" ? (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="space-y-7"
                >
                    {/* TOTAL REVENUE BANNER */}

                    <motion.section
                        variants={fadeUp}
                        className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-[#002F39] via-[#07566A] to-[#087F98] p-6 text-white shadow-[0_15px_35px_rgba(0,47,57,0.13)] sm:p-8"
                    >
                        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-[#48CAE4]/20 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-violet-400/20 blur-3xl" />

                        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                            <div>
                                <div className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#90E0EF] uppercase">
                                    <Wallet className="size-4" />
                                    Total marketplace revenue
                                </div>

                                <p className="mt-4 text-4xl font-black tracking-tight tabular-nums sm:text-5xl lg:text-6xl">
                                    <CountUp
                                        value={state.data.revenue.total}
                                        format={(n) => bdt.format(n)}
                                    />
                                </p>

                                <p className="mt-3 flex items-center gap-2 text-sm text-white/70">
                                    <CheckCircle2 className="size-4 text-[#70E7B4]" />
                                    From {nf.format(state.data.revenue.paidPayments)} paid payments
                                </p>
                            </div>

                            <motion.div
                                animate={
                                    reduce
                                        ? undefined
                                        : { rotate: [0, 5, -5, 0], y: [0, -5, 0] }
                                }
                                transition={{
                                    duration: 5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="grid size-20 place-items-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur sm:size-24"
                            >
                                <Wallet className="size-10 text-[#90E0EF] sm:size-12" />
                            </motion.div>
                        </div>
                    </motion.section>

                    {/* QUICK STATISTICS */}

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            label="Total users"
                            value={state.data.users.total}
                            description={`${nf.format(state.data.users.buyers)} users`}
                            icon={Users}
                            gradient="from-[#0096C7] to-[#48CAE4]"
                            iconBg="bg-[#E5F8FC] text-[#0096C7]"
                            index={0}
                        />

                        <StatCard
                            label="Total sellers"
                            value={state.data.sellers.total}
                            description={`${nf.format(state.data.sellers.approved)} approved sellers`}
                            icon={Store}
                            gradient="from-violet-500 to-fuchsia-400"
                            iconBg="bg-violet-50 text-violet-600"
                            index={1}
                        />

                        <StatCard
                            label="Total listings"
                            value={state.data.listings.total}
                            description={`${nf.format(state.data.listings.active)} active listings`}
                            icon={Package}
                            gradient="from-emerald-500 to-teal-400"
                            iconBg="bg-emerald-50 text-emerald-600"
                            index={2}
                        />

                        <StatCard
                            label="Total orders"
                            value={state.data.orders.total}
                            description={
                                state.data.orders.total === 0
                                    ? "No orders yet"
                                    : `${nf.format(state.data.orders.byStatus.delivered ?? 0)} delivered`
                            }
                            icon={ShoppingBag}
                            gradient="from-amber-400 to-orange-400"
                            iconBg="bg-amber-50 text-amber-600"
                            index={3}
                        />
                    </section>

                    {/* MAIN GRID */}

                    <div className="grid items-start gap-6 xl:grid-cols-[0.82fr_1.6fr]">
                        {/* LEFT: MARKETPLACE BREAKDOWN */}

                        <motion.aside
                            variants={fadeLeft}
                            className="rounded-3xl border border-[#DDECEF] bg-white p-5 shadow-[0_6px_28px_rgba(0,47,57,0.045)] sm:p-6"
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold tracking-[0.15em] text-[#149BB5] uppercase">
                                        Overview
                                    </p>
                                    <h2 className="mt-1 text-xl font-black text-[#002F39]">
                                        Marketplace activity
                                    </h2>
                                </div>

                                <div className="grid size-11 place-items-center rounded-2xl bg-[#E5F8FC] text-[#0786A0]">
                                    <Layers3 className="size-5" />
                                </div>
                            </div>

                            <motion.ul
                                variants={containerVariants}
                                initial="hidden"
                                animate="show"
                                className="mt-4"
                            >
                                <LedgerRow
                                    color={CYAN}
                                    label="Users"
                                    value={state.data.users.total}
                                    share={100}
                                    icon={Users}
                                    sub={
                                        <>
                                            {nf.format(state.data.users.buyers)} users
                                            {state.data.users.banned > 0
                                                ? `, ${nf.format(state.data.users.banned)} banned`
                                                : ""}
                                        </>
                                    }
                                />

                                <LedgerRow
                                    color={CORAL}
                                    label="Sellers"
                                    value={state.data.sellers.total}
                                    share={
                                        state.data.users.total
                                            ? (state.data.sellers.total / state.data.users.total) * 100
                                            : 0
                                    }
                                    icon={Store}
                                    sub={
                                        <>
                                            {nf.format(state.data.sellers.approved)} approved,{" "}
                                            {nf.format(state.data.sellers.pending)} pending
                                        </>
                                    }
                                />

                                <LedgerRow
                                    color={GREEN}
                                    label="Listings"
                                    value={state.data.listings.total}
                                    share={
                                        state.data.listings.total
                                            ? (state.data.listings.active / state.data.listings.total) * 100
                                            : 0
                                    }
                                    icon={Package}
                                    sub={
                                        <>
                                            {nf.format(state.data.listings.active)} active,{" "}
                                            {nf.format(state.data.listings.pending)} pending,{" "}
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
                                            ? ((state.data.orders.byStatus.delivered ?? 0) /
                                                state.data.orders.total) * 100
                                            : 0
                                    }
                                    icon={ShoppingBag}
                                    sub={
                                        state.data.orders.total === 0
                                            ? "No orders yet"
                                            : `${nf.format(
                                                state.data.orders.byStatus.delivered ?? 0
                                            )} delivered, ${nf.format(
                                                state.data.orders.byStatus.pending ?? 0
                                            )} pending`
                                    }
                                />
                            </motion.ul>

                            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#E8F9FC] to-[#F5F0FF] p-4">
                                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#0096C7] shadow-sm">
                                    <Activity className="size-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-[#002F39]">
                                        Marketplace insights
                                    </p>
                                    <p className="mt-0.5 text-[11px] leading-5 text-slate-500">
                                        Your platform activity at a glance.
                                    </p>
                                </div>
                            </div>
                        </motion.aside>

                        {/* RIGHT: CHARTS */}

                        <motion.div
                            variants={containerVariants}
                            className="min-w-0 space-y-6"
                        >
                            {/* LISTINGS VS ORDERS */}

                            <motion.section
                                variants={fadeUp}
                                className="overflow-hidden rounded-3xl border border-[#DDECEF] bg-white p-5 shadow-[0_6px_28px_rgba(0,47,57,0.045)] sm:p-6"
                                aria-label="Listings and orders by month"
                            >
                                <Heading
                                    note="New listings and orders, last 12 months"
                                    icon={BarChart3}
                                >
                                    Listings vs orders
                                </Heading>

                                {hasTrendData ? (
                                    <div className="h-72 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={chartData}
                                                margin={{
                                                    top: 8,
                                                    right: 8,
                                                    left: -12,
                                                    bottom: 0,
                                                }}
                                                barGap={5}
                                            >
                                                <CartesianGrid
                                                    stroke={GRID}
                                                    vertical={false}
                                                    strokeDasharray="4 5"
                                                />

                                                <XAxis
                                                    dataKey="label"
                                                    tick={{
                                                        fill: AXIS,
                                                        fontSize: 11,
                                                    }}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    dy={8}
                                                />

                                                <YAxis
                                                    allowDecimals={false}
                                                    tick={{
                                                        fill: AXIS,
                                                        fontSize: 11,
                                                    }}
                                                    tickLine={false}
                                                    axisLine={false}
                                                />

                                                <Tooltip
                                                    cursor={{
                                                        fill: "rgba(34,184,214,0.08)",
                                                    }}
                                                    contentStyle={tooltipStyle}
                                                />

                                                <Legend
                                                    iconType="circle"
                                                    wrapperStyle={{
                                                        fontSize: 12,
                                                        paddingTop: 12,
                                                    }}
                                                />

                                                <Bar
                                                    dataKey="listings"
                                                    name="Listings"
                                                    fill={CYAN}
                                                    radius={[7, 7, 0, 0]}
                                                    animationDuration={1000}
                                                />

                                                <Bar
                                                    dataKey="orders"
                                                    name="Orders"
                                                    fill={VIOLET}
                                                    radius={[7, 7, 0, 0]}
                                                    animationDuration={1000}
                                                    animationBegin={150}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="grid min-h-64 place-items-center rounded-2xl bg-gradient-to-br from-[#F1FBFD] to-[#F8F5FF] px-5 text-center">
                                        <div>
                                            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-[#0096C7] shadow-sm">
                                                <BarChart3 className="size-7" />
                                            </div>
                                            <p className="mt-4 font-bold text-[#002F39]">
                                                No activity yet
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Listings and orders will appear here once your marketplace has data.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </motion.section>

                            {/* REVENUE CHART */}

                            <motion.section
                                variants={fadeUp}
                                className="overflow-hidden rounded-3xl border border-[#DDECEF] bg-white p-5 shadow-[0_6px_28px_rgba(0,47,57,0.045)] sm:p-6"
                                aria-label="Revenue by month"
                            >
                                <Heading
                                    note="Paid payments, in BDT"
                                    icon={Wallet}
                                >
                                    Revenue by month
                                </Heading>

                                {hasRevenue ? (
                                    <div className="h-64 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart
                                                data={chartData}
                                                margin={{
                                                    top: 8,
                                                    right: 8,
                                                    left: 4,
                                                    bottom: 0,
                                                }}
                                            >
                                                <defs>
                                                    <linearGradient
                                                        id="ledgerRev"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor={CYAN}
                                                            stopOpacity={0.38}
                                                        />
                                                        <stop
                                                            offset="55%"
                                                            stopColor={VIOLET}
                                                            stopOpacity={0.12}
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor={CYAN}
                                                            stopOpacity={0}
                                                        />
                                                    </linearGradient>
                                                </defs>

                                                <CartesianGrid
                                                    stroke={GRID}
                                                    vertical={false}
                                                    strokeDasharray="4 5"
                                                />

                                                <XAxis
                                                    dataKey="label"
                                                    tick={{
                                                        fill: AXIS,
                                                        fontSize: 11,
                                                    }}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    dy={8}
                                                />

                                                <YAxis
                                                    tick={{
                                                        fill: AXIS,
                                                        fontSize: 11,
                                                    }}
                                                    tickLine={false}
                                                    axisLine={false}
                                                    tickFormatter={(v) =>
                                                        nf.format(Number(v))
                                                    }
                                                    width={64}
                                                />

                                                <Tooltip
                                                    contentStyle={tooltipStyle}
                                                    formatter={(v) =>
                                                        bdt.format(Number(v))
                                                    }
                                                />

                                                <Area
                                                    type="monotone"
                                                    dataKey="revenue"
                                                    name="Revenue"
                                                    stroke={CYAN}
                                                    strokeWidth={3.5}
                                                    fill="url(#ledgerRev)"
                                                    activeDot={{
                                                        r: 6,
                                                        strokeWidth: 3,
                                                        stroke: "#FFFFFF",
                                                        fill: VIOLET,
                                                    }}
                                                    animationDuration={1400}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="grid min-h-52 place-items-center rounded-2xl bg-gradient-to-br from-[#F1FBFD] to-[#FFF7EF] px-5 text-center">
                                        <div>
                                            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-[#F58A55] shadow-sm">
                                                <Wallet className="size-7" />
                                            </div>
                                            <p className="mt-4 font-bold text-[#002F39]">
                                                No paid payments yet
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Revenue activity will appear here.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </motion.section>
                        </motion.div>
                    </div>

                    {/* =================================================
                        LISTING STATUS
                    ================================================= */}

                    <motion.section
                        variants={fadeUp}
                        className="overflow-hidden rounded-3xl border border-[#DDECEF] bg-white p-5 shadow-[0_6px_28px_rgba(0,47,57,0.045)] sm:p-7"
                        aria-label="Listing status"
                    >
                        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="grid size-11 place-items-center rounded-2xl bg-[#F0EAFE] text-violet-600">
                                    <Layers3 className="size-5" />
                                </div>

                                <div>
                                    <h2 className="text-lg font-black text-[#002F39]">
                                        Listing status
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Overview of all marketplace listings
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-full bg-[#EAF9FC] px-4 py-2 text-xs font-bold text-[#087F98]">
                                {nf.format(state.data.listings.total)} total listings
                            </span>
                        </div>

                        {state.data.listings.total === 0 ? (
                            <div className="rounded-2xl bg-[#F5FAFB] py-10 text-center text-sm text-slate-500">
                                No listings yet.
                            </div>
                        ) : (
                            (() => {
                                const d = state.data.listings;

                                const rows = [
                                    {
                                        label: "Active",
                                        value: d.active,
                                        color: LISTING_COLORS.Active,
                                        bg: "bg-[#E5F8FC]",
                                        icon: CheckCircle2,
                                    },
                                    {
                                        label: "Pending",
                                        value: d.pending,
                                        color: LISTING_COLORS.Pending,
                                        bg: "bg-amber-50",
                                        icon: Clock3,
                                    },
                                    {
                                        label: "Sold",
                                        value: d.sold,
                                        color: LISTING_COLORS.Sold,
                                        bg: "bg-emerald-50",
                                        icon: ShoppingBag,
                                    },
                                    {
                                        label: "Rejected",
                                        value: d.rejected,
                                        color: LISTING_COLORS.Rejected,
                                        bg: "bg-red-50",
                                        icon: AlertCircle,
                                    },
                                ];

                                const total = Math.max(d.total, 1);

                                return (
                                    <>
                                        <div className="flex h-5 w-full overflow-hidden rounded-full bg-[#EEF4F6]">
                                            {rows.map((row, i) => (
                                                <motion.div
                                                    key={row.label}
                                                    className="h-full"
                                                    style={{
                                                        background: row.color,
                                                    }}
                                                    initial={{ width: 0 }}
                                                    animate={{
                                                        width: `${(row.value / total) * 100}%`,
                                                    }}
                                                    transition={{
                                                        duration: 1,
                                                        delay: 0.15 + i * 0.12,
                                                        ease: "easeOut",
                                                    }}
                                                />
                                            ))}
                                        </div>

                                        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                                            {rows.map((row, index) => {
                                                const Icon = row.icon;

                                                return (
                                                    <motion.div
                                                        key={row.label}
                                                        initial={
                                                            reduce
                                                                ? false
                                                                : { opacity: 0, y: 15 }
                                                        }
                                                        animate={{
                                                            opacity: 1,
                                                            y: 0,
                                                        }}
                                                        transition={{
                                                            delay: index * 0.1,
                                                        }}
                                                        whileHover={
                                                            reduce
                                                                ? undefined
                                                                : { y: -4 }
                                                        }
                                                        className={`rounded-2xl ${row.bg} p-4 transition-shadow hover:shadow-md sm:p-5`}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-xs font-bold text-slate-600">
                                                                {row.label}
                                                            </span>

                                                            <Icon
                                                                className="size-4"
                                                                style={{
                                                                    color: row.color,
                                                                }}
                                                            />
                                                        </div>

                                                        <p
                                                            className="mt-4 text-3xl font-black tabular-nums"
                                                            style={{
                                                                color: INK,
                                                            }}
                                                        >
                                                            <CountUp value={row.value} />
                                                        </p>

                                                        <p className="mt-1 text-[11px] font-semibold text-slate-500">
                                                            {Math.round(
                                                                (row.value / total) * 100,
                                                            )}
                                                            % of listings
                                                        </p>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    </>
                                );
                            })()
                        )}
                    </motion.section>
                </motion.div>
            ) : null}

            {/* =================================================
                FOOTER / REFRESH
            ================================================= */}

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DDECEF] bg-white/80 px-5 py-4 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-[#E5F8FC] text-[#0786A0]">
                        <Activity className="size-5" />
                    </div>

                    <div>
                        <p className="text-xs font-bold text-[#002F39]">
                            Bechedaw analytics
                        </p>

                        <p className="mt-0.5 text-[11px] text-slate-500">
                            {state.status === "ready"
                                ? `Updated ${new Date(
                                    state.data.generatedAt,
                                ).toLocaleTimeString("en-US", {
                                    hour: "numeric",
                                    minute: "2-digit",
                                })}`
                                : "Your marketplace overview"}
                        </p>
                    </div>
                </div>

                <Button
                    variant="outline"
                    className="h-10 rounded-xl border-[#BFE8F0] bg-white px-5 font-bold text-[#087F98] transition-all hover:border-[#48CAE4] hover:bg-[#EAF9FC]"
                    onClick={reload}
                    disabled={state.status === "loading"}
                >
                    <RefreshCw
                        className={`mr-2 size-4 ${
                            state.status === "loading" ? "animate-spin" : ""
                        }`}
                    />
                    Refresh overview
                </Button>
            </div>
        </div>
    );
}
