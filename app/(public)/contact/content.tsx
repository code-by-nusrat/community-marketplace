"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowUpRight,
    Check,
    Clock,
    Copy,
    Flag,
    Globe,
    Mail,
    MapPin,
    PackageCheck,
    Phone,
    Store,
    User,
    type LucideIcon,
} from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { siteConfig } from "@/lib/site-config";

const container = "mx-auto w-full max-w-6xl px-4 sm:px-6";

const FAQ = [
    {
        q: "How do I become a seller?",
        a: "Open Become a Seller from your dashboard and submit your business name, a short description and a document such as your NID. An admin reviews it, and you can list products once it is approved.",
    },
    {
        q: "Why is my new listing not visible yet?",
        a: "Every new listing waits for admin approval before it appears in the marketplace. You will get a notification when it is approved or rejected.",
    },
    {
        q: "Is paying on Bechedaw.com safe?",
        a: "Yes. Payments go through an online payment gateway, and we confirm each payment on our server before an order is marked as paid. You never need to send cash or transfer money to a stranger.",
    },
    {
        q: "What if my order never arrives or is not as described?",
        a: "Contact us with your order ID. Admins can look into the order and handle refund requests.",
    },
    {
        q: "Who can leave a review?",
        a: "Only users, and only after an order is marked as delivered. Each order can be reviewed once.",
    },
];

const DAY_NAMES = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toMinutes(hhmm: string) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
}

function computeStatus() {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: siteConfig.timezone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    const day = DAY_SHORT.indexOf(get("weekday"));
    const minutes = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
    const { openDays, open, close } = siteConfig.hours;
    const isOpen =
        openDays.includes(day) &&
        minutes >= toMinutes(open) &&
        minutes < toMinutes(close);
    if (isOpen) return { open: true, text: `Open now, until ${close}`, day };
    let next = day;
    let dayLabel = "today";
    if (!(openDays.includes(day) && minutes < toMinutes(open))) {
        for (let i = 1; i <= 7; i++) {
            next = (day + i) % 7;
            if (openDays.includes(next)) {
                dayLabel = DAY_NAMES[next];
                break;
            }
        }
    }
    return { open: false, text: `Closed, opens ${dayLabel} at ${open}`, day };
}

/**
 * Re-reads the support status once a minute without calling setState in an
 * effect. The server snapshot is null so the first render matches the server.
 */
function subscribeMinute(onChange: () => void) {
    const id = setInterval(onChange, 60_000);
    return () => clearInterval(id);
}

function useSupportStatus() {
    const snap = useSyncExternalStore<string | null>(
        subscribeMinute,
        () => {
            const s = computeStatus();
            return `${s.open ? "1" : "0"}|${s.day}|${s.text}`;
        },
        () => null
    );
    return useMemo(() => {
        if (!snap) return null;
        const [open, day, ...rest] = snap.split("|");
        return { open: open === "1", day: Number(day), text: rest.join("|") };
    }, [snap]);
}

function XIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

/* A contact method drawn as a hanging price tag, after the logo mark. */
function ContactTag({
    icon: Icon,
    label,
    value,
    href,
    action,
    tone,
    tilt,
    delay,
}: {
    icon: LucideIcon;
    label: string;
    value: string;
    href?: string;
    action?: string;
    tone: string;
    tilt: number;
    delay: number;
}) {
    const reduce = useReducedMotion();
    const [copied, setCopied] = useState(false);

    async function copy() {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            /* clipboard blocked: the text is still selectable */
        }
    }

    return (
        <motion.div
            initial={reduce ? false : { opacity: 0, y: -40, rotate: tilt * 3 }}
            animate={{ opacity: 1, y: 0, rotate: reduce ? 0 : tilt }}
            whileHover={reduce ? undefined : { rotate: 0, y: -6 }}
            transition={{ type: "spring", stiffness: 160, damping: 14, delay }}
            style={{ transformOrigin: "top center" }}
            className="flex flex-col items-center"
        >
            <span aria-hidden className="h-8 w-px bg-white/40" />
            <div className={`relative flex w-full flex-1 flex-col rounded-3xl rounded-t-[2.5rem] bg-linear-to-br ${tone} p-6 pt-12 text-center shadow-xl shadow-black/25`}>
                <span aria-hidden className="absolute top-4 left-1/2 size-4 -translate-x-1/2 rounded-full bg-[#00303A] ring-4 ring-white/50" />
                <span className="mx-auto grid size-14 place-items-center rounded-2xl rounded-tr-none bg-white text-[#002F39] shadow-md">
                    <Icon className="h-6 w-6" aria-hidden />
                </span>
                <p className="mt-4 text-xs font-bold tracking-[0.18em] text-[#002F39]/70 uppercase">{label}</p>
                <p className="mt-1 flex-1 text-lg font-extrabold wrap-anywhere text-[#00252D]">{value}</p>
                <div className="mt-5 flex justify-center gap-2 border-t-2 border-dashed border-[#002F39]/20 pt-4">
                    {href ? (
                        <a href={href} className="inline-flex items-center gap-1.5 rounded-full bg-[#002F39] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#00404F]">
                            {action} <ArrowUpRight className="h-4 w-4" aria-hidden />
                        </a>
                    ) : null}
                    <button
                        type="button"
                        onClick={() => void copy()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/70 px-4 py-2 text-sm font-bold text-[#002F39] transition hover:bg-white"
                    >
                        {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

const QUICK_HELP: { icon: LucideIcon; title: string; text: string; href: string; tone: string }[] = [
    { icon: Store, title: "Become a seller", text: "Apply with your business details.", href: "/dashboard/user/become-seller", tone: "from-amber-400 to-orange-500" },
    { icon: PackageCheck, title: "Track an order", text: "Payment and delivery status.", href: "/dashboard/user/orders", tone: "from-[#0096C7] to-[#48CAE4]" },
    { icon: User, title: "Update your profile", text: "Name, photo, phone and address.", href: "/dashboard/user/profile", tone: "from-violet-600 to-fuchsia-500" },
    { icon: Flag, title: "Report a listing", text: "Email us about anything unsafe.", href: `mailto:${siteConfig.supportEmail}?subject=${encodeURIComponent("Report a listing")}`, tone: "from-rose-500 to-red-500" },
];

const FAQ_TONES = ["bg-[#48CAE4]", "bg-amber-400", "bg-emerald-400", "bg-fuchsia-400", "bg-rose-400"];

export default function ContactContent() {
    const reduce = useReducedMotion();
    const status = useSupportStatus();

    return (
        <div className="bg-[#F6FBFC] text-[#00252D]">
            {/* Hero with hanging tags */}
            <section className="relative overflow-hidden bg-linear-to-br from-[#002F39] via-[#00404F] to-[#0A7F98] pb-16 text-white">
                <div aria-hidden className="absolute -top-24 -left-16 size-80 rounded-full bg-[#45C7DF]/30 blur-3xl" />
                <div aria-hidden className="absolute top-10 -right-20 size-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
                <div aria-hidden className="absolute bottom-0 left-1/3 size-72 rounded-full bg-amber-400/15 blur-3xl" />

                <div className={`${container} relative pt-14 text-center sm:pt-20`}>
                    <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/20" aria-live="polite">
                        <span className="relative flex size-2.5">
                            {status?.open ? <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300 opacity-75" /> : null}
                            <span className={`relative inline-flex size-2.5 rounded-full ${status?.open ? "bg-emerald-300" : "bg-amber-300"}`} />
                        </span>
                        {status ? status.text : "Checking hours…"}
                    </p>
                    <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-black tracking-tight text-balance sm:text-6xl">
                        Pick a tag, <span className="bg-linear-to-r from-[#90E0EF] via-amber-200 to-pink-300 bg-clip-text text-transparent">say hello</span>.
                    </h1>
                    <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
                        Trouble with an order, a payment or a seller application? A real person from Bechedaw.com will help you.
                    </p>

                    {/* the rail the tags hang from */}
                    <div aria-hidden className="mt-10 h-1.5 rounded-full bg-linear-to-r from-transparent via-white/50 to-transparent" />
                    <div className="grid items-stretch gap-6 md:grid-cols-3">
                        <ContactTag icon={Mail} label="Email us" value={siteConfig.supportEmail} href={`mailto:${siteConfig.supportEmail}`} action="Write" tone="from-[#CAF0F8] to-[#48CAE4]" tilt={-2} delay={0.1} />
                        <ContactTag icon={Phone} label="Call us" value={siteConfig.phone} href={`tel:${siteConfig.phoneHref}`} action="Call" tone="from-amber-100 to-amber-400" tilt={1.5} delay={0.22} />
                        <ContactTag icon={MapPin} label="Based in" value={siteConfig.addressLines.join(", ")} tone="from-emerald-100 to-emerald-400" tilt={-1} delay={0.34} />
                    </div>
                </div>
            </section>

            {/* Shortcuts */}
            <section className={`${container} py-14 sm:py-20`}>
                <h2 className="text-3xl font-black tracking-tight">
                    Need something quick<span className="text-[#0096C7]">?</span>
                </h2>
                <p className="mt-2 text-slate-600">Jump straight to the right place.</p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {QUICK_HELP.map(({ icon: Icon, title, text, href, tone }, i) => (
                        <motion.li
                            key={title}
                            initial={reduce ? false : { opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: i * 0.08 }}
                        >
                            <Link
                                href={href}
                                className={`group relative flex h-full min-h-44 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br ${tone} p-5 text-white shadow-lg transition hover:-translate-y-1.5 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-[#002F39] focus-visible:outline-none`}
                            >
                                <Icon aria-hidden className="absolute -top-3 -right-3 size-28 rotate-12 text-white/25 transition group-hover:rotate-0 group-hover:scale-110" />
                                <span className="flex items-center justify-between gap-2 text-lg font-extrabold">
                                    {title}
                                    <ArrowUpRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden />
                                </span>
                                <span className="mt-1 text-sm text-white/90">{text}</span>
                            </Link>
                        </motion.li>
                    ))}
                </ul>
            </section>

            {/* Week strip */}
            <section className={container}>
                <div className="rounded-[2rem] bg-white p-6 shadow-[0_24px_60px_-30px_rgba(8,60,80,0.45)] ring-1 ring-[#E0E9EC] sm:p-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="flex items-center gap-2 text-2xl font-black tracking-tight">
                                <Clock className="h-6 w-6 text-[#0096C7]" aria-hidden /> Support week
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">Times shown in Bangladesh time.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-slate-500">Follow us</span>
                            <a href={siteConfig.social.x} target="_blank" rel="noopener noreferrer" aria-label="Bechedaw.com on X" className="grid size-11 place-items-center rounded-2xl rounded-tr-none bg-[#002F39] text-white transition hover:-rotate-6">
                                <XIcon className="h-4 w-4" />
                            </a>
                            <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Bechedaw.com on Facebook" className="grid size-11 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br from-[#0096C7] to-[#48CAE4] text-white transition hover:rotate-6">
                                <Globe className="h-5 w-5" aria-hidden />
                            </a>
                        </div>
                    </div>
                    <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                        {DAY_NAMES.map((day, i) => {
                            const on = siteConfig.hours.openDays.includes(i);
                            const today = status?.day === i;
                            return (
                                <li
                                    key={day}
                                    aria-current={today ? "date" : undefined}
                                    className={`rounded-2xl px-3 py-4 text-center ${
                                        today
                                            ? "bg-linear-to-br from-[#002F39] to-[#0A7F98] text-white shadow-lg"
                                            : on
                                              ? "bg-[#E6F7FB]"
                                              : "bg-rose-50 text-rose-700"
                                    }`}
                                >
                                    <p className="text-xs font-bold tracking-widest uppercase">{DAY_SHORT[i]}</p>
                                    <p className="mt-2 text-sm font-extrabold tabular-nums">
                                        {on ? `${siteConfig.hours.open} to ${siteConfig.hours.close}` : "Closed"}
                                    </p>
                                    {today ? <p className="mt-1 text-[11px] font-semibold text-[#90E0EF]">Today</p> : null}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </section>

            {/* FAQ */}
            <section className={`${container} py-16 sm:py-24`}>
                <div className="mx-auto max-w-3xl">
                    <h2 className="text-center text-3xl font-black tracking-tight text-balance sm:text-4xl">
                        Answers to what people ask most
                    </h2>
                    <p className="mt-3 text-center text-slate-600">Cannot find yours? Email or call us and we will get back to you.</p>
                    <Accordion multiple={false} defaultValue={["item-0"]} className="mt-8 w-full space-y-3">
                        {FAQ.map((f, i) => (
                            <AccordionItem key={f.q} value={`item-${i}`} className="rounded-2xl border border-[#E0E9EC] bg-white px-4 shadow-sm sm:px-5">
                                <AccordionTrigger className="py-4 text-left text-base font-bold">
                                    <span className="flex items-center gap-3">
                                        <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-xl rounded-tr-none text-sm font-black text-[#00252D] ${FAQ_TONES[i % FAQ_TONES.length]}`}>
                                            ?
                                        </span>
                                        {f.q}
                                    </span>
                                </AccordionTrigger>
                                <AccordionContent className="pl-12 text-base leading-relaxed text-slate-600">{f.a}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </section>
        </div>
    );
}