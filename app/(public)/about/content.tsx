"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Check,
  ClipboardCheck,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/* Brand tokens, taken from the navbar and hero: cyan accent, deep teal ink. */
const brandVars = {
  "--brand": "190 72% 56%",
  "--brand-deep": "192 85% 27%",
  "--ink": "196 52% 12%",
} as CSSProperties;

const primaryCta =
  "h-12 rounded-xl bg-gradient-to-r from-[hsl(var(--brand))] to-[hsl(190_80%_75%)] px-6 font-semibold text-[hsl(var(--ink))] shadow-[0_10px_30px_-10px_hsl(var(--brand)/0.8)] transition hover:brightness-105";
const ghostCtaDark =
  "h-12 rounded-xl border border-white/15 bg-white/10 px-6 font-semibold text-white transition hover:bg-white/15 hover:text-white";
const container = "mx-auto w-full max-w-7xl px-4 sm:px-6";

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[hsl(var(--brand-deep))]">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-[hsl(var(--ink))] sm:text-4xl">
        {title}
      </h2>
      {lede ? <p className="mt-3 text-base text-slate-600">{lede}</p> : null}
    </div>
  );
}

const withoutUs = [
  "Anyone can post, and nobody checks who they are",
  "Finding one item at your price in your area is a scroll marathon",
  "Cash handovers or risky manual transfers",
  "No reviews, so trust is a guess",
  "Nobody to report a scam to",
];

const withUs = [
  "Sellers are approved by an admin before they can list",
  "Search by category, price, condition and location",
  "Online payment, confirmed on our server before an order counts as paid",
  "Ratings and reviews from real buyers",
  "Admins can ban users, suspend sellers and remove listings",
];

type Checkpoint = { icon: LucideIcon; title: string; text: string };

const checkpoints: Checkpoint[] = [
  {
    icon: BadgeCheck,
    title: "Seller approved",
    text: "Sellers apply first. An admin reviews every application before anyone can list.",
  },
  {
    icon: ClipboardCheck,
    title: "Listing reviewed",
    text: "New listings wait for admin approval and only then appear in the marketplace.",
  },
  {
    icon: CreditCard,
    title: "Payment verified",
    text: "Buyers pay through an online gateway. We confirm it on our server before the order is marked paid.",
  },
  {
    icon: Truck,
    title: "Seller ships",
    text: "The seller sees the paid order and marks it as shipped.",
  },
  {
    icon: PackageCheck,
    title: "Buyer confirms",
    text: "The buyer marks the order as delivered once the product arrives.",
  },
  {
    icon: Star,
    title: "Honest review",
    text: "Only delivered orders can be reviewed, once each. Reviews build the seller trust score.",
  },
];

const roles: { icon: LucideIcon; title: string; points: string[] }[] = [
  {
    icon: ShoppingBag,
    title: "Buyers",
    points: [
      "Search and filter by price, condition and location",
      "Save favorites to a wishlist",
      "Pay online and track every order",
      "Review the seller after delivery",
    ],
  },
  {
    icon: Store,
    title: "Sellers",
    points: [
      "Apply once and get approved by an admin",
      "List products with photos, price and condition",
      "Manage sales and mark orders as shipped",
      "Buy too, with the same account",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Admin team",
    points: [
      "Approve sellers and listings",
      "Manage users, categories and orders",
      "Handle refund requests",
      "Watch platform analytics",
    ],
  },
];

export default function AboutContent() {
  return (
    <div style={brandVars} className="bg-white text-[hsl(var(--ink))]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[hsl(var(--ink))] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <div
          className={`${container} relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]`}
        >
          <div>
            <Badge className="mb-6 gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium text-white hover:bg-white/10">
              <Tag className="h-4 w-4 text-[hsl(var(--brand))]" />
              About Bechedaw.com
            </Badge>
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              A marketplace your neighbours can{" "}
              <span className="text-[hsl(var(--brand))]">actually trust</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              Bechedaw.com is a community marketplace for pre-owned goods. List
              what you no longer need, find affordable second-hand products
              near you, and deal with people who have been checked.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard/user/become-seller" className={primaryCta}>
                Start Selling <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/listings" className={ghostCtaDark}>
                Explore Listings
              </Link>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="rounded-2xl bg-white p-5 text-[hsl(var(--ink))] shadow-2xl sm:p-6">
              <div className="flex items-center justify-between">
                <Badge
                  variant="secondary"
                  className="rounded-full bg-slate-100 text-slate-700"
                >
                  Example listing
                </Badge>
                <span className="text-xs text-slate-500">Dhaka</span>
              </div>
              <p className="mt-4 text-lg font-semibold">
                Wooden study desk, solid sheesham
              </p>
              <p className="text-sm text-slate-600">Used · Furniture</p>
              <p className="mt-2 text-2xl font-bold">৳ 8,500</p>
              <ul className="mt-5 grid gap-2.5 border-t border-slate-200 pt-5 text-sm">
                {[
                  "Seller approved by an admin",
                  "Listing reviewed before going live",
                  "Payment confirmed on the server",
                  "Buyer review after delivery",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--brand))] text-[hsl(var(--ink))]">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Problem and answer */}
      <section className="py-16 sm:py-20">
        <div className={container}>
          <Reveal>
            <SectionHeading
              eyebrow="Why we exist"
              title="Buying second-hand should not feel like a gamble"
              lede="Social media buy-and-sell groups are chaotic. We built one organized, checked and searchable place instead."
            />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal className="h-full">
              <Card className="h-full rounded-2xl border-slate-200 bg-slate-50 shadow-none">
                <CardHeader>
                  <CardTitle className="text-xl">Social media groups</CardTitle>
                  <CardDescription>What most people put up with today</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-3.5">
                    {withoutUs.map((t) => (
                      <li key={t} className="flex items-start gap-3 text-slate-700">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                          <X className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Reveal>
            <Reveal delay={0.1} className="h-full">
              <Card className="h-full rounded-2xl border-0 bg-[hsl(var(--ink))] text-white shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl">Bechedaw.com</CardTitle>
                  <CardDescription className="text-white/70">
                    A trusted place for the community
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-3.5">
                    {withUs.map((t) => (
                      <li key={t} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--brand))] text-[hsl(var(--ink))]">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Checkpoints */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className={container}>
          <Reveal>
            <SectionHeading
              eyebrow="How a sale stays safe"
              title="Six checkpoints between a listing and a review"
              lede="Every sale follows the same path, so buyers and sellers always know what comes next."
            />
          </Reveal>
          <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {checkpoints.map((c, i) => (
              <li key={c.title}>
                <Reveal delay={i * 0.06} className="h-full">
                  <div className="h-full border-t-2 border-[hsl(var(--brand))] pt-4">
                    <div className="mb-3 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--ink))] text-[hsl(var(--brand))]">
                        <c.icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-slate-500">
                        Step {i + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold">{c.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {c.text}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Roles */}
      <section className="py-16 sm:py-20">
        <div className={container}>
          <Reveal>
            <SectionHeading
              eyebrow="Who is it for"
              title="Built for buyers, sellers and the people who keep it fair"
            />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {roles.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.08} className="h-full">
                <Card className="h-full rounded-2xl border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader>
                    <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-[hsl(var(--brand)/0.18)] text-[hsl(var(--brand-deep))]">
                      <r.icon className="h-6 w-6" />
                    </span>
                    <CardTitle className="text-xl">{r.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid gap-2.5 text-sm text-slate-700">
                      {r.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--brand-deep))]" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Assistant */}
      <section className="pb-16 sm:pb-20">
        <div className={container}>
          <Reveal>
            <div className="grid items-center gap-10 rounded-3xl bg-slate-50 p-6 sm:p-10 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[hsl(var(--brand-deep))]">
                  Bechedaw Assistant
                </p>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Tell it what you need. It finds what exists.
                </h2>
                <p className="mt-3 text-slate-600">
                  Describe the product, your budget and your area. The assistant
                  looks through real listings on the platform and suggests the
                  closest matches. It never makes up products, prices or
                  availability.
                </p>
              </div>
              <div className="grid gap-3" aria-label="Example conversation">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[hsl(var(--ink))] px-4 py-3 text-white">
                  I need a used iPhone under 30,000 BDT in Dhaka
                </div>
                <div className="flex max-w-[90%] items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--brand))] text-[hsl(var(--ink))]">
                    <Bot className="h-5 w-5" />
                  </span>
                  <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 text-slate-700">
                    Let me check the current listings that match your budget and
                    location, and show you the closest ones.
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[hsl(var(--ink))] py-16 text-white sm:py-20">
        <div className={`${container} flex flex-col items-start justify-between gap-8 md:flex-row md:items-center`}>
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Got something you no longer need?
            </h2>
            <p className="mt-3 text-white/75">
              Someone nearby is looking for it. Apply to sell, get approved and
              list your first product.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/user/become-seller" className={primaryCta}>
              Start Selling <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/listings" className={ghostCtaDark}>
              Explore Listings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}