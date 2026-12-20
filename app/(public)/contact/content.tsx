"use client";

import Link from "next/link";
import {
    useMemo,
    useState,
    useSyncExternalStore,
    type CSSProperties,
    type FormEvent,
    type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import {
    ArrowUpRight,
    CheckCircle2,
    Clock,
    Flag,
    Globe,
    Loader2,
    Mail,
    MapPin,
    PackageCheck,
    Phone,
    Send,
    Store,
    User,
    type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/lib/site-config";

/* Brand tokens: cyan from the navbar, deep teal for text, soft tints for surfaces. */
const brandVars = {
    "--brand": "190 72% 56%",
    "--brand-deep": "192 85% 27%",
    "--ink": "196 52% 12%",
} as CSSProperties;

const primaryCta =
    "h-12 rounded-full bg-[hsl(var(--brand))] px-7 text-base font-semibold text-[hsl(var(--ink))] shadow-[0_8px_24px_-10px_hsl(var(--brand))] transition hover:bg-[hsl(190_72%_62%)] disabled:opacity-60";
const container = "mx-auto w-full max-w-6xl px-4 sm:px-6";
const fieldCls =
    "h-12 rounded-2xl border-slate-200 bg-slate-50/60 px-4 text-base focus-visible:bg-white";

const TOPICS = [
    { value: "order", label: "Order or payment help" },
    { value: "seller", label: "Seller application" },
    { value: "report", label: "Report a listing or user" },
    { value: "feedback", label: "Feedback or ideas" },
    { value: "other", label: "Something else" },
];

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
        a: "Only buyers, and only after an order is marked as delivered. Each order can be reviewed once.",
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

type FormState = {
    name: string;
    email: string;
    topic: string;
    orderId: string;
    message: string;
};
type Errors = Partial<Record<keyof FormState, string>>;

const emptyForm: FormState = {
    name: "",
    email: "",
    topic: "order",
    orderId: "",
    message: "",
};

function validate(f: FormState): Errors {
    const e: Errors = {};
    if (f.name.trim().length < 2) e.name = "Enter your name so we know who to reply to.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
        e.email = "Enter an email address we can reply to, like name@example.com.";
    if (f.orderId && !/^[A-Za-z0-9_-]{6,40}$/.test(f.orderId.trim()))
        e.orderId = "Order IDs use letters, numbers, dashes and underscores.";
    if (f.message.trim().length < 20)
        e.message = "Write at least 20 characters so we can give a useful answer.";
    return e;
}

function ContactTile({
    icon: Icon,
    label,
    href,
    children,
}: {
    icon: LucideIcon;
    label: string;
    href?: string;
    children: ReactNode;
}) {
    const body = (
        <div className="flex h-full items-center gap-4 rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_10px_40px_-18px_rgba(8,60,80,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(8,60,80,0.3)]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--brand)/0.16)] text-[hsl(var(--brand-deep))]">
                <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
                <p className="text-sm text-slate-500">{label}</p>
                <p className="wrap-break-word text-base font-semibold text-[hsl(var(--ink))]">{children}</p>
            </div>
        </div>
    );
    return href ? (
        <a href={href} className="block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--brand-deep))]">
            {body}
        </a>
    ) : (
        <div className="h-full">{body}</div>
    );
}

export default function ContactContent() {
    const reduce = useReducedMotion();
    const status = useSupportStatus();
    const [form, setForm] = useState<FormState>(emptyForm);
    const [errors, setErrors] = useState<Errors>({});
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const showOrderId = form.topic === "order" || form.topic === "report";

    function update<K extends keyof FormState>(key: K, value: FormState[K]) {
        setForm((f) => ({ ...f, [key]: value }));
        if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    }

    function pickTopic(topic: string) {
        update("topic", topic);
        document.getElementById("contact-form")?.scrollIntoView({
            behavior: reduce ? "auto" : "smooth",
            block: "start",
        });
        window.setTimeout(() => document.getElementById("message")?.focus(), 400);
    }

    async function onSubmit(ev: FormEvent<HTMLFormElement>) {
        ev.preventDefault();
        const found = validate(form);
        setErrors(found);
        const first = (["name", "email", "orderId", "message"] as const).find((k) => found[k]);
        if (first) {
            document.getElementById(first)?.focus();
            return;
        }
        setSending(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name.trim(),
                    email: form.email.trim(),
                    topic: form.topic,
                    orderId: showOrderId ? form.orderId.trim() : "",
                    message: form.message.trim(),
                }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => null);
                throw new Error(data?.message ?? "The server could not accept your message.");
            }
            setSent(true);
            setForm(emptyForm);
            toast.success("Message sent. We will reply by email.");
        } catch (err) {
            toast.error(
                err instanceof Error ? err.message : "Could not send your message. Please try again."
            );
        } finally {
            setSending(false);
        }
    }

    const quickHelp: {
        icon: LucideIcon;
        title: string;
        text: string;
        href?: string;
        topic?: string;
    }[] = [
        { icon: Store, title: "Become a seller", text: "Apply with your business details.", href: "/dashboard/user/become-seller" },
        { icon: PackageCheck, title: "Track an order", text: "Payment and delivery status.", href: "/dashboard/user/orders" },
        { icon: User, title: "Update your profile", text: "Name, photo, phone and address.", href: "/dashboard/user/profile" },
        { icon: Flag, title: "Report a listing", text: "Tell us about anything unsafe.", topic: "report" },
    ];

    const rowCls =
        "group flex w-full items-center gap-4 rounded-2xl p-3 text-left transition hover:bg-[hsl(var(--brand)/0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--brand-deep))]";

    return (
        <div style={brandVars} className="bg-white text-[hsl(var(--ink))]">
            {/* Hero */}
            <section className="relative overflow-hidden">
                <div
                    aria-hidden
                    className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[hsl(var(--brand)/0.18)] blur-3xl"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute -left-32 top-40 h-80 w-80 rounded-full bg-[hsl(var(--brand)/0.1)] blur-3xl"
                />
                <div className={`${container} relative pb-10 pt-16 sm:pb-14 sm:pt-24`}>
                    <motion.div
                        initial={reduce ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="max-w-3xl"
                    >
                        <Badge className="mb-6 gap-2 rounded-full border-0 bg-[hsl(var(--brand)/0.16)] px-4 py-1.5 text-sm font-semibold text-[hsl(var(--brand-deep))] hover:bg-[hsl(var(--brand)/0.16)]">
                            <Mail className="h-4 w-4" />
                            Contact us
                        </Badge>
                        <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                            Say hello. We read{" "}
                            <span className="text-[hsl(var(--brand-deep))]">every message</span>.
                        </h1>
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                            Problem with an order, a payment or a seller application? Write to us
                            and a real person from Bechedaw.com will reply by email.
                        </p>
                    </motion.div>

                    <div className="mt-12 grid gap-4 md:grid-cols-3">
                        <ContactTile icon={Mail} label="Email us" href={`mailto:${siteConfig.supportEmail}`}>
                            {siteConfig.supportEmail}
                        </ContactTile>
                        <ContactTile icon={Phone} label="Call us" href={`tel:${siteConfig.phoneHref}`}>
                            {siteConfig.phone}
                        </ContactTile>
                        <ContactTile icon={MapPin} label="Based in">
                            {siteConfig.addressLines.join(", ")}
                        </ContactTile>
                    </div>
                </div>
            </section>

            {/* Form and help */}
            <section className="bg-[hsl(var(--brand)/0.06)] py-14 sm:py-20">
                <div className={`${container} grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]`}>
                    <div className="grid gap-10">
                        <div>
                            <h2 className="mb-1 text-2xl font-bold tracking-tight">Need something quick?</h2>
                            <p className="mb-4 text-slate-600">These shortcuts answer most questions.</p>
                            <ul className="grid gap-1">
                                {quickHelp.map((q) => {
                                    const content = (
                                        <>
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[hsl(var(--brand-deep))] shadow-sm">
                                                <q.icon className="h-5 w-5" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-semibold">{q.title}</span>
                                                <span className="block text-sm text-slate-600">{q.text}</span>
                                            </span>
                                            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[hsl(var(--brand-deep))]" />
                                        </>
                                    );
                                    return (
                                        <li key={q.title}>
                                            {q.href ? (
                                                <Link href={q.href} className={rowCls}>
                                                    {content}
                                                </Link>
                                            ) : (
                                                <button type="button" onClick={() => pickTopic(q.topic ?? "other")} className={rowCls}>
                                                    {content}
                                                </button>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="rounded-3xl bg-white p-6 shadow-[0_10px_40px_-18px_rgba(8,60,80,0.25)]">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="text-xl font-bold">Support hours</h2>
                                {status ? (
                                    <Badge
                                        className={
                                            status.open
                                                ? "rounded-full border-0 bg-[hsl(var(--brand))] text-[hsl(var(--ink))] hover:bg-[hsl(var(--brand))]"
                                                : "rounded-full border-0 bg-slate-100 text-slate-700 hover:bg-slate-100"
                                        }
                                    >
                                        {status.open ? "Open now" : "Closed"}
                                    </Badge>
                                ) : null}
                            </div>
                            <p className="mb-4 flex items-center gap-2 text-sm text-slate-600" aria-live="polite">
                                <Clock className="h-4 w-4" />
                                {status ? status.text : "Checking hours…"}
                            </p>
                            <ul className="text-sm">
                                {DAY_NAMES.map((d, i) => {
                                    const on = siteConfig.hours.openDays.includes(i);
                                    const today = status?.day === i;
                                    return (
                                        <li
                                            key={d}
                                            className={`flex justify-between rounded-xl px-3 py-2 ${today ? "bg-[hsl(var(--brand)/0.14)] font-semibold" : ""}`}
                                        >
                                            <span>{d}</span>
                                            <span className="tabular-nums text-slate-600">
                                                {on ? `${siteConfig.hours.open} to ${siteConfig.hours.close}` : "Closed"}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="mt-3 px-3 text-xs text-slate-500">Times shown in Bangladesh time.</p>
                            <div className="mt-5 flex items-center gap-3 border-t border-slate-100 px-3 pt-5">
                                <span className="mr-1 text-sm text-slate-500">Follow us</span>
                                <a
                                    href={siteConfig.social.x}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Bechedaw.com on X"
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--brand)/0.16)] text-[hsl(var(--brand-deep))] transition hover:bg-[hsl(var(--brand))] hover:text-[hsl(var(--ink))]"
                                >
                                    <XIcon className="h-4 w-4" />
                                </a>
                                <a
                                    href={siteConfig.social.facebook}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Bechedaw.com on Facebook"
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--brand)/0.16)] text-[hsl(var(--brand-deep))] transition hover:bg-[hsl(var(--brand))] hover:text-[hsl(var(--ink))]"
                                >
                                    <Globe className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </div>

                    <Card
                        id="contact-form"
                        className="scroll-mt-24 rounded-[2rem] border-0 bg-white shadow-[0_24px_60px_-24px_rgba(8,60,80,0.35)]"
                    >
                        <CardContent className="p-6 sm:p-10">
                            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Send us a message</h2>
                            <p className="mb-8 mt-2 text-slate-600">
                                We usually reply within one working day.
                            </p>

                            {sent ? (
                                <div className="grid gap-5 rounded-3xl bg-[hsl(var(--brand)/0.12)] p-6">
                                    <div className="flex items-start gap-3">
                                        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[hsl(var(--brand-deep))]" />
                                        <div>
                                            <p className="text-lg font-semibold">Thanks, your message is on its way</p>
                                            <p className="text-sm text-slate-700">
                                                We will reply to the email address you gave us, usually within one working day.
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <Button variant="outline" className="rounded-full bg-white" onClick={() => setSent(false)}>
                                            Send another message
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={onSubmit} noValidate className="grid gap-6">
                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">Your name</Label>
                                            <Input
                                                id="name"
                                                autoComplete="name"
                                                maxLength={80}
                                                value={form.name}
                                                onChange={(e) => update("name", e.target.value)}
                                                aria-invalid={!!errors.name}
                                                aria-describedby={errors.name ? "name-error" : undefined}
                                                className={fieldCls}
                                            />
                                            {errors.name ? <p id="name-error" className="text-sm font-medium text-red-600">{errors.name}</p> : null}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                autoComplete="email"
                                                maxLength={120}
                                                placeholder="you@example.com"
                                                value={form.email}
                                                onChange={(e) => update("email", e.target.value)}
                                                aria-invalid={!!errors.email}
                                                aria-describedby={errors.email ? "email-error" : undefined}
                                                className={fieldCls}
                                            />
                                            {errors.email ? <p id="email-error" className="text-sm font-medium text-red-600">{errors.email}</p> : null}
                                        </div>
                                    </div>

                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="topic">What is this about?</Label>
                                            <Select value={form.topic} onValueChange={(v) => v && update("topic", v)}>
                                                <SelectTrigger id="topic" className={`${fieldCls} w-full`}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {TOPICS.map((t) => (
                                                        <SelectItem key={t.value} value={t.value}>
                                                            {t.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        {showOrderId ? (
                                            <div className="grid gap-2">
                                                <Label htmlFor="orderId">
                                                    Order ID <span className="font-normal text-slate-500">(optional)</span>
                                                </Label>
                                                <Input
                                                    id="orderId"
                                                    maxLength={40}
                                                    value={form.orderId}
                                                    onChange={(e) => update("orderId", e.target.value)}
                                                    aria-invalid={!!errors.orderId}
                                                    aria-describedby={errors.orderId ? "orderId-error" : undefined}
                                                    className={fieldCls}
                                                />
                                                {errors.orderId ? <p id="orderId-error" className="text-sm font-medium text-red-600">{errors.orderId}</p> : null}
                                            </div>
                                        ) : null}
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="message">Your message</Label>
                                        <Textarea
                                            id="message"
                                            rows={6}
                                            maxLength={1000}
                                            placeholder="Tell us what happened or what you need."
                                            value={form.message}
                                            onChange={(e) => update("message", e.target.value)}
                                            aria-invalid={!!errors.message}
                                            aria-describedby={errors.message ? "message-error" : undefined}
                                            className="min-h-40 resize-y rounded-2xl border-slate-200 bg-slate-50/60 p-4 text-base focus-visible:bg-white"
                                        />
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                {errors.message ? <p id="message-error" className="text-sm font-medium text-red-600">{errors.message}</p> : null}
                                            </div>
                                            <span className="text-xs tabular-nums text-slate-500">{form.message.length} / 1000</span>
                                        </div>
                                    </div>

                                    <div>
                                        <Button type="submit" disabled={sending} className={primaryCta}>
                                            {sending ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                                                </>
                                            ) : (
                                                <>
                                                    Send message <Send className="h-4 w-4" />
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-16 sm:py-24">
                <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]`}>
                    <div>
                        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(var(--brand-deep))]">
                            Before you write
                        </p>
                        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                            Answers to what people ask most
                        </h2>
                        <p className="mt-4 max-w-sm text-slate-600">
                            Cannot find yours? Use the form above and we will get back to you.
                        </p>
                    </div>
                    <Accordion multiple={false} defaultValue={["item-0"]} className="w-full">
                        {FAQ.map((f, i) => (
                            <AccordionItem key={f.q} value={`item-${i}`} className="border-slate-200">
                                <AccordionTrigger className="py-5 text-left text-base font-semibold">{f.q}</AccordionTrigger>
                                <AccordionContent className="text-base leading-relaxed text-slate-600">{f.a}</AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </section>
        </div>
    );
}