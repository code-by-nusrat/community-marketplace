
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
  Sparkles,
  Heart,
  Search,
  Leaf,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const colors = {
  "--ink": "225 35% 19%",
  "--purple": "258 75% 68%",
  "--mint": "157 48% 77%",
  "--peach": "22 100% 85%",
  "--blue": "202 90% 85%",
  "--yellow": "45 100% 83%",
} as CSSProperties;

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6";

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

const float = {
  animate: {
    y: [0, -12, 0],
    rotate: [0, 4, 0],
    transition: {
      duration: 5,
      repeat: Infinity,
      ease: "easeInOut" as const,
    },
  },
};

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
      variants={fadeUp}
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: reduce ? 0 : 0.65,
        delay: reduce ? 0 : delay,
        ease: "easeOut",
      }}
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
    <div className="mb-12 max-w-2xl">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-purple-700">
        <Sparkles className="h-4 w-4" />
        {eyebrow}
      </div>

      <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-4xl lg:text-5xl">
        {title}
      </h2>

      {lede && (
        <p className="mt-4 text-base leading-relaxed text-slate-500 sm:text-lg">
          {lede}
        </p>
      )}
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
  "Ratings and reviews from real users",
  "Admins can ban users, suspend sellers and remove listings",
];

type Checkpoint = {
  icon: typeof BadgeCheck;
  title: string;
  text: string;
  color: string;
};

const checkpoints: Checkpoint[] = [
  {
    icon: BadgeCheck,
    title: "Seller approved",
    text: "Sellers apply first. An admin reviews every application before anyone can list.",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: ClipboardCheck,
    title: "Listing reviewed",
    text: "New listings wait for admin approval and only then appear in the marketplace.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: CreditCard,
    title: "Payment verified",
    text: "Users pay through an online gateway. We confirm it on our server before the order is marked paid.",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    icon: Truck,
    title: "Seller ships",
    text: "The seller sees the paid order and marks it as shipped.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: PackageCheck,
    title: "User confirms",
    text: "The user marks the order as delivered once the product arrives.",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Star,
    title: "Honest review",
    text: "Only delivered orders can be reviewed, once each. Reviews build the seller trust score.",
    color: "bg-pink-100 text-pink-600",
  },
];

const roles = [
  {
    icon: ShoppingBag,
    title: "Users",
    description: "Discover great finds at prices you'll love.",
    points: [
      "Search and filter by price, condition and location",
      "Save favorites to a wishlist",
      "Pay online and track every order",
      "Review the seller after delivery",
    ],
    color: "bg-[#E8F1FF]",
    iconColor: "bg-blue-200 text-blue-700",
    tag: "For buyers",
  },
  {
    icon: Store,
    title: "Sellers",
    description: "Give your pre-loved products a new home.",
    points: [
      "Apply once and get approved by an admin",
      "List products with photos, price and condition",
      "Manage sales and mark orders as shipped",
      "Buy too, with the same account",
    ],
    color: "bg-[#E9F9EF]",
    iconColor: "bg-green-200 text-green-700",
    tag: "For creators",
  },
  {
    icon: ShieldCheck,
    title: "Admin team",
    description: "Keeping our community safe and fair.",
    points: [
      "Approve sellers and listings",
      "Manage users, categories and orders",
      "Handle refund requests",
      "Watch platform analytics",
    ],
    color: "bg-[#F3EAFF]",
    iconColor: "bg-purple-200 text-purple-700",
    tag: "For managers",
  },
];

export default function AboutContent() {
  const reduce = useReducedMotion();

  return (
    <div
      style={colors}
      className="overflow-hidden bg-white text-slate-800 selection:bg-purple-200"
    >
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F0E9FF] via-[#F5F4FF] to-[#E5F7F5]">
        <div className="pointer-events-none absolute inset-0">
          <motion.div
            {...(!reduce ? float : {})}
            className="absolute -right-20 top-10 h-72 w-72 rounded-full bg-purple-200/50 blur-3xl"
          />
          <motion.div
            {...(!reduce ? float : {})}
            className="absolute -bottom-20 left-0 h-72 w-72 rounded-full bg-teal-200/50 blur-3xl"
          />
          <div className="absolute right-[35%] top-20 h-16 w-16 rounded-2xl border-2 border-white/70 rotate-12" />
          <div className="absolute bottom-20 left-[45%] h-10 w-10 rounded-full bg-yellow-200/80" />
        </div>

        <div
          className={`${container} relative grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-2`}
        >
          <div>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-7 rounded-full border border-white bg-white/80 px-5 py-2 text-sm text-purple-700 shadow-sm hover:bg-white">
                <Sparkles className="mr-2 h-4 w-4" />
                About Bechedaw.com
              </Badge>

              <h1 className="text-4xl font-black leading-[1.12] tracking-tight text-slate-800 sm:text-5xl lg:text-6xl">
                A marketplace your neighbours can{" "}
                <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-teal-600 bg-clip-text text-transparent">
                  actually trust.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-relaxed text-slate-600">
                Bechedaw.com is a community marketplace for pre-owned goods.
                List what you no longer need, find affordable second-hand
                products near you, and deal with people who have been checked.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href="/dashboard/user/become-seller"
                  className="group inline-flex h-13 items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 px-7 py-4 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1 hover:shadow-xl"
                >
                  Start Selling
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/listings"
                  className="inline-flex h-13 items-center gap-2 rounded-2xl border border-white bg-white/80 px-7 py-4 font-bold text-slate-700 shadow-sm transition hover:-translate-y-1 hover:bg-white"
                >
                  Explore Listings
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-5 text-sm font-medium text-slate-500">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-green-600" />
                  Verified sellers
                </span>
                <span className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-pink-500" />
                  Community first
                </span>
              </div>
            </motion.div>
          </div>

          {/* Hero illustration */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mx-auto w-full max-w-lg"
          >
            <motion.div
              {...(!reduce ? float : {})}
              className="absolute -left-5 top-12 z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-200 text-yellow-700 shadow-lg sm:-left-8"
            >
              <Star className="h-8 w-8 fill-current" />
            </motion.div>

            <motion.div
              {...(!reduce ? float : {})}
              className="absolute -right-3 bottom-16 z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-200 text-green-700 shadow-lg sm:-right-8"
            >
              <Leaf className="h-8 w-8" />
            </motion.div>

            <div className="rounded-[2.5rem] border border-white/80 bg-white/80 p-4 shadow-2xl shadow-purple-200/60 backdrop-blur-xl sm:p-7">
              <div className="flex items-center justify-between">
                <Badge className="rounded-full bg-purple-100 text-purple-700 hover:bg-purple-100">
                  <ShoppingBag className="mr-1 h-3 w-3" />
                  Example listing
                </Badge>
                <span className="text-xs font-semibold text-slate-400">
                  Dhaka, Bangladesh
                </span>
              </div>

              <div className="relative mt-5 flex h-52 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#FCE8D9] via-[#F5E7FF] to-[#E3F6F0]">
                <motion.div
                  animate={reduce ? {} : { y: [0, -8, 0], rotate: [0, 2, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="flex h-36 w-48 items-center justify-center rounded-2xl bg-white shadow-xl"
                >
                  <div className="flex flex-col items-center">
                    <div className="h-16 w-32 rounded-lg bg-gradient-to-b from-[#B9875E] to-[#8C5D3F] shadow-md" />
                    <div className="flex w-36 justify-between px-2">
                      <div className="h-12 w-2 rounded-b bg-[#8C5D3F]" />
                      <div className="h-12 w-2 rounded-b bg-[#8C5D3F]" />
                    </div>
                  </div>
                </motion.div>
                <div className="absolute bottom-4 right-4 rounded-xl bg-white/90 px-3 py-2 text-xs font-bold text-green-700 shadow">
                  <BadgeCheck className="mr-1 inline h-4 w-4" />
                  Verified
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      Wooden study desk
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Used · Furniture
                    </p>
                  </div>
                  <span className="rounded-xl bg-green-100 px-3 py-2 text-sm font-bold text-green-700">
                    ৳ 8,500
                  </span>
                </div>

                <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
                  {[
                    "Seller approved by an admin",
                    "Listing reviewed before going live",
                    "Payment confirmed on the server",
                    "User review after delivery",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROBLEM VS SOLUTION */}
      <section className="relative py-20 sm:py-28">
        <div className={container}>
          <Reveal>
            <SectionHeading
              eyebrow="Why we exist"
              title="Buying second-hand should not feel like a gamble."
              lede="Social media buy-and-sell groups are chaotic. We built one organized, checked and searchable place instead."
            />
          </Reveal>

          <div className="grid gap-7 md:grid-cols-2">
            <Reveal className="h-full">
              <Card className="h-full rounded-[2rem] border-0 bg-[#FFF0EE] p-3 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <CardHeader>
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-500">
                    <X className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-2xl text-slate-800">
                    Social media groups
                  </CardTitle>
                  <CardDescription className="text-slate-500">
                    What most people put up with today
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-4">
                    {withoutUs.map((item, i) => (
                      <motion.li
                        key={item}
                        initial={reduce ? false : { opacity: 0, x: -15 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-red-500">
                          <X className="h-3.5 w-3.5" />
                        </span>
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Reveal>

            <Reveal delay={0.12} className="h-full">
              <Card className="h-full rounded-[2rem] border-0 bg-[#E9F8F0] p-3 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">
                <CardHeader>
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-600">
                    <BadgeCheck className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-2xl text-slate-800">
                    Bechedaw.com
                  </CardTitle>
                  <CardDescription className="text-slate-500">
                    A trusted place for the community
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-4">
                    {withUs.map((item, i) => (
                      <motion.li
                        key={item}
                        initial={reduce ? false : { opacity: 0, x: 15 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-green-600">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        {item}
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CHECKPOINTS */}
      <section className="bg-gradient-to-br from-[#F7F3FF] via-[#F5FAFF] to-[#F0FBF6] py-20 sm:py-28">
        <div className={container}>
          <Reveal>
            <SectionHeading
              eyebrow="How a sale stays safe"
              title="Six checkpoints between a listing and a review."
              lede="Every sale follows the same path, so users and sellers always know what comes next."
            />
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {checkpoints.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.07} className="h-full">
                <motion.div
                  whileHover={reduce ? {} : { y: -9, scale: 1.02 }}
                  className="h-full rounded-3xl border border-white bg-white/80 p-5 shadow-sm backdrop-blur transition-shadow hover:shadow-xl"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.color}`}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-800">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {item.text}
                  </p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ROLES */}
      <section className="py-20 sm:py-28">
        <div className={container}>
          <Reveal>
            <SectionHeading
              eyebrow="Who is it for"
              title="A community built for everyone."
              lede="Whether you're buying, selling or keeping the platform fair, there's a place for you."
            />
          </Reveal>

          <div className="grid gap-7 md:grid-cols-3">
            {roles.map((role, i) => (
              <Reveal key={role.title} delay={i * 0.1} className="h-full">
                <motion.div
                  whileHover={reduce ? {} : { y: -10 }}
                  className={`h-full rounded-[2rem] border border-white p-7 shadow-sm transition-shadow hover:shadow-xl ${role.color}`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${role.iconColor}`}>
                      <role.icon className="h-7 w-7" />
                    </div>
                    <Badge className="rounded-full border-0 bg-white/80 px-4 py-2 text-slate-600 hover:bg-white">
                      {role.tag}
                    </Badge>
                  </div>

                  <h3 className="mt-7 text-2xl font-extrabold text-slate-800">
                    {role.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {role.description}
                  </p>

                  <div className="my-6 h-px bg-slate-300/50" />

                  <ul className="grid gap-4">
                    {role.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AI ASSISTANT */}
      <section className="pb-20 sm:pb-28">
        <div className={container}>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#F0E9FF] via-[#E9F3FF] to-[#E4F8F0] p-7 sm:p-12 lg:p-16">
              <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-purple-200/50 blur-3xl" />
              <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-teal-200/50 blur-3xl" />

              <div className="relative grid items-center gap-12 lg:grid-cols-2">
                <div>
                  <Badge className="mb-5 rounded-full border-0 bg-white/80 px-4 py-2 text-purple-700 hover:bg-white">
                    <Bot className="mr-2 h-4 w-4" />
                    Bechedaw Assistant
                  </Badge>

                  <h2 className="text-3xl font-black leading-tight text-slate-800 sm:text-4xl lg:text-5xl">
                    Tell it what you need.
                    <span className="text-purple-600">
                      {" "}It finds what exists.
                    </span>
                  </h2>

                  <p className="mt-5 text-base leading-relaxed text-slate-600">
                    Describe the product, your budget and your area. The
                    assistant looks through real listings on the platform and
                    suggests the closest matches. It never makes up products,
                    prices or availability.
                  </p>

                  <div className="mt-7 flex items-center gap-3 text-sm font-semibold text-slate-600">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-purple-600 shadow-sm">
                      <Search className="h-5 w-5" />
                    </span>
                    Smarter product discovery
                  </div>
                </div>

                {/* Chat preview */}
                <div className="rounded-[2rem] border border-white bg-white/80 p-5 shadow-xl backdrop-blur-lg sm:p-7">
                  <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-pink-400 text-white">
                      <Bot className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">
                        Bechedaw AI
                      </p>
                      <p className="text-xs text-green-600">
                        ● Ready to help
                      </p>
                    </div>
                  </div>

                  <motion.div
                    initial={reduce ? false : { opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="ml-auto max-w-[90%] rounded-2xl rounded-br-sm bg-gradient-to-r from-purple-600 to-pink-500 px-5 py-4 text-sm leading-relaxed text-white shadow-md"
                  >
                    I need a used iPhone under 30,000 BDT in Dhaka.
                  </motion.div>

                  <motion.div
                    initial={reduce ? false : { opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="mt-5 flex items-start gap-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div className="rounded-2xl rounded-tl-sm border border-slate-100 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600 shadow-sm">
                      Let me check the current listings that match your budget
                      and location, and show you the closest ones.
                    </div>
                  </motion.div>

                  <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-5">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-purple-500" />
                    <span className="text-xs text-slate-400">
                      Example conversation
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#EDE5FF] via-[#FFECE6] to-[#E4F7EF] py-20 sm:py-24">
        <motion.div
          {...(!reduce ? float : {})}
          className="absolute left-[10%] top-10 text-purple-300"
        >
          <Sparkles className="h-12 w-12" />
        </motion.div>

        <motion.div
          {...(!reduce ? float : {})}
          className="absolute bottom-10 right-[12%] text-pink-300"
        >
          <Heart className="h-12 w-12" />
        </motion.div>

        <div className={`${container} relative`}>
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-purple-600 shadow-lg shadow-purple-100">
              <ShoppingBag className="h-8 w-8" />
            </div>

            <h2 className="text-3xl font-black tracking-tight text-slate-800 sm:text-4xl lg:text-5xl">
              Got something you no longer need?
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Someone nearby is looking for it. Apply to sell, get approved
              and list your first product.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                href="/dashboard/user/become-seller"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 px-7 py-4 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-1 hover:shadow-xl"
              >
                Start Selling
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-2xl border border-white bg-white/80 px-7 py-4 font-bold text-slate-700 shadow-sm transition hover:-translate-y-1 hover:bg-white"
              >
                Explore Listings
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
