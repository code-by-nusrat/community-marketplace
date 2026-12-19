"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  Globe,
  Flag,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

const brandVars = {
  "--brand": "190 72% 56%",
  "--brand-deep": "192 85% 27%",
  "--ink": "196 52% 12%",
} as CSSProperties;

const primaryCta =
  "h-12 rounded-xl bg-gradient-to-r from-[hsl(var(--brand))] to-[hsl(190_80%_75%)] px-6 font-semibold text-[hsl(var(--ink))] shadow-[0_10px_30px_-10px_hsl(var(--brand)/0.8)] transition hover:brightness-105 disabled:opacity-60";
const container = "mx-auto w-full max-w-7xl px-4 sm:px-6";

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
  if (isOpen) return { open: true, text: `Open now, until ${close}` };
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
  return { open: false, text: `Closed, opens ${dayLabel} at ${open}` };
}

function useSupportStatus() {
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    setStatus(computeStatus());
    const id = setInterval(() => setStatus(computeStatus()), 60_000);
    return () => clearInterval(id);
  }, []);
  return status;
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

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--brand)/0.18)] text-[hsl(var(--brand-deep))]">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <div className="font-medium text-[hsl(var(--ink))]">{children}</div>
      </div>
    </div>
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
    { icon: Store, title: "Become a seller", text: "Apply with your business details and a document.", href: "/dashboard/user/become-seller" },
    { icon: PackageCheck, title: "Track an order", text: "See the payment and delivery status of each purchase.", href: "/dashboard/user/orders" },
    { icon: User, title: "Update your profile", text: "Change your name, photo, phone number or address.", href: "/dashboard/user/profile" },
    { icon: Flag, title: "Report a listing", text: "Tell us about anything that looks wrong or unsafe.", topic: "report" },
  ];

  const cardCls =
    "h-full rounded-2xl border-slate-200 bg-white text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--brand-deep))]";

  return (
    <div style={brandVars} className="bg-white text-[hsl(var(--ink))]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[hsl(var(--ink))] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className={`${container} relative py-14 sm:py-20`}>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <Badge className="mb-6 gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium text-white hover:bg-white/10">
              <Mail className="h-4 w-4 text-[hsl(var(--brand))]" />
              Contact us
            </Badge>
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Questions? We reply like{" "}
              <span className="text-[hsl(var(--brand))]">real people</span>.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-white/75">
              Problem with an order, a payment or a seller application? Send us
              a message and the Bechedaw.com team will get back to you by email.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quick help */}
      <section className="pt-14">
        <div className={container}>
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Need something quick?</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickHelp.map((q) => {
              const inner = (
                <Card className={cardCls}>
                  <CardHeader className="pb-3">
                    <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--ink))] text-[hsl(var(--brand))]">
                      <q.icon className="h-5 w-5" />
                    </span>
                    <CardTitle className="text-lg">{q.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600">{q.text}</p>
                  </CardContent>
                </Card>
              );
              return q.href ? (
                <Link key={q.title} href={q.href} className="block h-full rounded-2xl focus-visible:outline-none">
                  {inner}
                </Link>
              ) : (
                <button
                  key={q.title}
                  type="button"
                  onClick={() => pickTopic(q.topic ?? "other")}
                  className="block h-full w-full rounded-2xl focus-visible:outline-none"
                >
                  {inner}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Form and details */}
      <section className="py-14 sm:py-20">
        <div className={`${container} grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]`}>
          <Card id="contact-form" className="scroll-mt-24 rounded-2xl border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-2xl">Send us a message</CardTitle>
              <CardDescription>
                We usually reply within one working day. Fields marked optional
                can be left empty.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sent ? (
                <div className="grid gap-4 rounded-xl border border-[hsl(var(--brand)/0.5)] bg-[hsl(var(--brand)/0.12)] p-6">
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
                    <Button variant="outline" className="rounded-xl" onClick={() => setSent(false)}>
                      Send another message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="grid gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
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
                        className="h-11 rounded-xl"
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
                        className="h-11 rounded-xl"
                      />
                      {errors.email ? <p id="email-error" className="text-sm font-medium text-red-600">{errors.email}</p> : null}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="topic">What is this about?</Label>
                      <Select value={form.topic} onValueChange={(v) => v && update("topic", v)}>
                        <SelectTrigger id="topic" className="h-11 rounded-xl">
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
                          className="h-11 rounded-xl"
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
                      className="min-h-35 resize-y rounded-xl"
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

          <div className="grid gap-6">
            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">Reach us directly</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5">
                <InfoRow icon={Mail} label="Email">
                  <a href={`mailto:${siteConfig.supportEmail}`} className="wrap-break-word underline-offset-4 hover:underline">
                    {siteConfig.supportEmail}
                  </a>
                </InfoRow>
                <InfoRow icon={Phone} label="Phone">
                  <a href={`tel:${siteConfig.phoneHref}`} className="underline-offset-4 hover:underline">
                    {siteConfig.phone}
                  </a>
                </InfoRow>
                <InfoRow icon={MapPin} label="Based in">
                  {siteConfig.addressLines.map((l) => (
                    <span key={l} className="block">{l}</span>
                  ))}
                </InfoRow>
                <div className="flex items-center gap-3 border-t border-slate-200 pt-5">
                  <span className="mr-1 text-xs font-medium uppercase tracking-wide text-slate-500">Follow us</span>
                  <a
                    href={siteConfig.social.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Bechedaw.com on X"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--ink))] text-white transition hover:bg-[hsl(var(--brand-deep))]"
                  >
                    <XIcon className="h-4 w-4" />
                  </a>
                  <a
                    href={siteConfig.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Bechedaw.com on Facebook"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--ink))] text-white transition hover:bg-[hsl(var(--brand-deep))]"
                  >
                    <Globe className="h-4 w-4" />
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-slate-200 shadow-sm">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xl">Support hours</CardTitle>
                {status ? (
                  <Badge
                    className={
                      status.open
                        ? "rounded-full bg-[hsl(var(--brand))] text-[hsl(var(--ink))] hover:bg-[hsl(var(--brand))]"
                        : "rounded-full bg-slate-200 text-slate-700 hover:bg-slate-200"
                    }
                  >
                    {status.open ? "Open now" : "Closed"}
                  </Badge>
                ) : null}
              </CardHeader>
              <CardContent>
                <p className="mb-3 flex items-center gap-2 text-sm text-slate-600" aria-live="polite">
                  <Clock className="h-4 w-4" />
                  {status ? status.text : "Checking hours…"}
                </p>
                <ul className="text-sm">
                  {DAY_NAMES.map((d, i) => {
                    const on = siteConfig.hours.openDays.includes(i);
                    return (
                      <li key={d} className="flex justify-between rounded-md px-2 py-1.5 odd:bg-slate-50">
                        <span>{d}</span>
                        <span className="tabular-nums text-slate-600">
                          {on ? `${siteConfig.hours.open} to ${siteConfig.hours.close}` : "Closed"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-xs text-slate-500">Times shown in Bangladesh time.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-14 sm:py-20">
        <div className={container}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[hsl(var(--brand-deep))]">
            Before you write
          </p>
          <h2 className="mb-8 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
            Answers to what people ask most
          </h2>
          <Accordion multiple={false} defaultValue={["item-0"]} className="max-w-3xl">
            {FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
                <AccordionContent className="text-slate-600">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </div>
  );
}