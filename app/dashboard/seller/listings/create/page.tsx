"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  Lightbulb,
  PenLine,
  Rocket,
  Tag,
  Sparkles,
  ShoppingBag,
  Stars,
  ArrowUpRight,
} from "lucide-react";

import { ListingForm } from "@/components/dashboard/listing-form";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { publicApi, sellerApi, type Category } from "@/lib/dashboard-api";


const STEPS = [
  {
    icon: PenLine,
    title: "Create your listing",
    note: "Add details and photos",
    color: "from-[#FF8FAB] to-[#FFC2D1]",
  },
  {
    icon: ClipboardCheck,
    title: "Admin review",
    note: "We check your listing",
    color: "from-[#A78BFA] to-[#C4B5FD]",
  },
  {
    icon: Rocket,
    title: "Go live!",
    note: "Reach potential users",
    color: "from-[#6EE7B7] to-[#A7F3D0]",
  },
];


const TIPS = [
  {
    icon: Camera,
    title: "Bright, clear photos",
    note: "Show the item from different angles.",
    color: "bg-[#D9F7FC] text-[#0086A8]",
  },
  {
    icon: Tag,
    title: "A specific title",
    note: "Brand, model and size help users search.",
    color: "bg-[#E0F5FF] text-[#087BA8]",
  },
  {
    icon: DollarSign,
    title: "A fair price",
    note: "Compare similar listings before setting yours.",
    color: "bg-[#DDF8F5] text-[#087F86]",
  },
  {
    icon: Lightbulb,
    title: "Be honest",
    note: "Mention scratches or missing parts upfront.",
    color: "bg-[#E8F5FF] text-[#1676A3]",
  },
];

const stagger: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

export default function CreateListingPage() {
  const router = useRouter();
  const reduce = useReducedMotion();

  const { user, isPending, isApprovedSeller } = useSellerAccess(
    "/dashboard/seller/listings/create"
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApprovedSeller) return;

    let cancelled = false;

    publicApi
      .categories()
      .then((data) => {
        if (!cancelled) {
          setCategories(
            data.categories.filter((category) => category.isActive)
          );
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load categories."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isApprovedSeller]);

  if (isPending || !user) {
    return (
      <div className="grid min-h-60 place-items-center">
        <div className="flex flex-col items-center gap-3">
          <motion.div
            animate={
              reduce
                ? undefined
                : { rotate: 360 }
            }
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="grid size-12 place-items-center rounded-2xl bg-white text-[#0096C7] shadow-lg"
          >
            <ShoppingBag className="size-6" />
          </motion.div>
          <p className="text-sm font-semibold text-[#03161D]">
            Preparing your marketplace...
          </p>
        </div>
      </div>
    );
  }

  if (!isApprovedSeller) {
    return (
      <div className="rounded-3xl border border-white/70 bg-white/85 p-8 text-center shadow-lg">
        <ClipboardCheck className="mx-auto size-10 text-[#0096C7]" />
        <p className="mt-3 font-bold text-[#03161D]">
          Seller approval is required to create listings.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      className="relative mx-auto max-w-7xl space-y-7 pb-8"
      variants={stagger}
      initial={reduce ? false : "hidden"}
      animate="show"
    >
      {/* Decorative cyan background */}
      <div className="pointer-events-none absolute -right-10 top-10 -z-10 size-72 rounded-full bg-white/50 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 top-[520px] -z-10 size-72 rounded-full bg-[#90E0EF]/50 blur-3xl" />

      {/* Hero */}
      <motion.section
        variants={rise}
        className="relative isolate overflow-hidden rounded-[2rem] border border-[#D7EEF4] bg-gradient-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 text-[#00252D] shadow-sm md:p-9"
      >
        {/* Floating circles */}
        <motion.div
          aria-hidden
          className="absolute -right-16 -top-24 -z-10 size-80 rounded-full border-[35px] border-[#48CAE4]/25"
          animate={
            reduce
              ? undefined
              : { rotate: 360, scale: [1, 1.08, 1] }
          }
          transition={{
            rotate: {
              duration: 35,
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        />

        <motion.div
          aria-hidden
          className="absolute -bottom-28 right-1/3 -z-10 size-64 rounded-full bg-[#48CAE4]/25 blur-3xl"
          animate={
            reduce
              ? undefined
              : { x: [0, 35, 0], y: [0, -20, 0] }
          }
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(#0096C7 1.5px, transparent 1.5px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative">
          {/* Label */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#BFE3EC] bg-white px-4 py-2 text-[10px] font-extrabold tracking-[0.2em] text-[#087F98]">
              <motion.span
                className="size-2 rounded-full bg-[#90E0EF]"
                animate={
                  reduce
                    ? undefined
                    : { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }
                }
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                }}
              />
              SELLER STUDIO
            </span>

            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Stars className="size-3.5 text-[#087F98]" />
              Your next sale starts here
            </span>
          </div>

          <div className="mt-7 flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-5xl">
                Turn your items
                <br />
                into{" "}
                <span className="bg-gradient-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">
                  opportunities.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">
                Have something to sell? Give it a place in Bechedaw.
                Create your listing, add the details and let users
                discover what you have.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#BFE3EC] bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 backdrop-blur-md">
                <CheckCircle2 className="size-4 text-[#087F98]" />
                Your listing will be reviewed before going live.
              </div>
            </div>

            {/* Animated icon */}
            <motion.div
              aria-hidden
              className="hidden size-40 shrink-0 items-center justify-center rounded-[2.5rem] border border-[#BFE3EC] bg-white shadow-2xl backdrop-blur-xl md:flex"
              animate={
                reduce
                  ? undefined
                  : { y: [0, -12, 0], rotate: [0, 5, 0] }
              }
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div className="relative grid size-28 place-items-center rounded-[2rem] bg-gradient-to-br from-[#90E0EF] to-[#0096C7] shadow-xl">
                <ShoppingBag className="size-14 text-[#03161D]" />
                <motion.span
                  className="absolute -right-3 -top-3 grid size-10 place-items-center rounded-xl bg-white text-[#0096C7] shadow-lg"
                  animate={
                    reduce
                      ? undefined
                      : { rotate: [0, 12, -12, 0] }
                  }
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                  }}
                >
                  <Sparkles className="size-5" />
                </motion.span>
              </div>
            </motion.div>
          </div>

          {/* Steps */}
          <div className="mt-9">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#087F98]">
                YOUR SELLER JOURNEY
              </p>
              <span className="text-[10px] font-semibold text-slate-500">
                3 SIMPLE STEPS
              </span>
            </div>

            <ol className="grid gap-3 sm:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, note }, i) => (
                <motion.li
                  key={title}
                  initial={
                    reduce ? false : { opacity: 0, y: 18 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.3 + i * 0.15,
                    duration: 0.5,
                  }}
                  whileHover={
                    reduce
                      ? undefined
                      : { y: -6, scale: 1.02 }
                  }
                  className="group flex items-center gap-3 rounded-2xl border border-[#BFE3EC] bg-white p-4 backdrop-blur-md transition-colors hover:bg-[#E0F6FB]"
                >
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${STEPS[i].color} text-[#03161D] shadow-lg`}
                  >
                    <Icon className="size-5" />
                  </span>

                  <div className="min-w-0">
                    <p className="text-[9px] font-extrabold tracking-[0.17em] text-[#087F98]">
                      STEP {i + 1}
                      {i === 0 ? " · START HERE" : ""}
                    </p>
                    <p className="mt-1 truncate text-sm font-extrabold text-[#00252D]">
                      {title}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-slate-500">
                      {note}
                    </p>
                  </div>

                  <ArrowUpRight className="ml-auto size-4 shrink-0 text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#087F98]" />
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </motion.section>

      {/* Main content */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
        {/* Listing form */}
        <motion.div
          variants={rise}
          className="min-w-0 rounded-[2rem] border border-white/70 bg-white/90 p-3 shadow-[0_15px_45px_-25px_rgba(3,22,29,0.3)] backdrop-blur-xl sm:p-5"
        >
          <div className="mb-5 flex items-center gap-3 px-2 pt-2">
            <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-[#48CAE4] to-[#0096C7] text-white shadow-lg shadow-[#0096C7]/20">
              <PenLine className="size-5" />
            </div>

            <div>
              <h2 className="text-base font-black text-[#03161D]">
                Create your listing
              </h2>
              <p className="text-xs text-slate-500">
                Add the information users need
              </p>
            </div>
          </div>

          <ListingForm
            categories={categories}
            submitLabel="Submit for review"
            busy={busy}
            error={error}
            onSubmit={async (values) => {
              setBusy(true);
              setError(null);

              try {
                await sellerApi.createListing(values);
                router.push("/dashboard/seller/listings");
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Could not create the listing."
                );
                setBusy(false);
              }
            }}
          />
        </motion.div>

        {/* Right sidebar */}
        <motion.aside
          variants={rise}
          className="space-y-5 lg:sticky lg:top-6"
        >
          {/* Tips */}
          <section className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/95 shadow-[0_15px_40px_-20px_rgba(3,22,29,0.3)]">
            <div className="flex items-center gap-3 bg-gradient-to-r from-[#CAF0F8] to-[#EAF9FC] px-5 py-4 text-[#00252D]">
              <div className="grid size-10 place-items-center rounded-xl bg-white">
                <Lightbulb className="size-5 text-[#087F98]" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.18em] text-[#087F98]">
                  SELLER GUIDE
                </p>
                <h2 className="text-sm font-black">
                  Tips for a great listing
                </h2>
              </div>
            </div>

            <ul className="space-y-3 p-4">
              {TIPS.map(({ icon: Icon, title, note, color }, index) => (
                <motion.li
                  key={title}
                  initial={
                    reduce ? false : { opacity: 0, x: 15 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.25 + index * 0.12,
                    duration: 0.4,
                  }}
                  whileHover={
                    reduce ? undefined : { x: 5 }
                  }
                  className="flex items-start gap-3 rounded-2xl border border-[#D9F3F8] bg-[#F5FCFD] p-3 transition-colors hover:bg-[#EAF9FC]"
                >
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}
                  >
                    <Icon className="size-4" />
                  </span>

                  <div>
                    <p className="text-xs font-extrabold text-[#03161D]">
                      {title}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">
                      {note}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </section>

          {/* What happens next */}
          <motion.section
            whileHover={
              reduce ? undefined : { y: -5 }
            }
            className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-[0_15px_40px_-20px_rgba(3,22,29,0.3)]"
          >
            <div className="absolute -right-8 -top-8 size-28 rounded-full bg-[#90E0EF]/40 blur-2xl" />

            <div className="relative flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-[#D9F7FC] text-[#0086A8]">
                <CheckCircle2 className="size-5" />
              </div>

              <h2 className="text-sm font-black text-[#03161D]">
                What happens next?
              </h2>
            </div>

            <p className="relative mt-3 text-xs leading-6 text-slate-600">
              After submission, your listing appears in{" "}
              <span className="font-bold text-[#0096C7]">
                My Listings
              </span>{" "}
              as pending. Once an admin approves it, your product
              becomes available for users.
            </p>

            <div className="relative mt-4 rounded-xl bg-[#EAF9FC] p-3">
              <p className="flex items-center gap-2 text-[11px] font-bold text-[#087F98]">
                <ClipboardCheck className="size-4" />
                Review before publishing
              </p>
            </div>
          </motion.section>

          {/* Motivation card */}
          <motion.section
            whileHover={
              reduce ? undefined : { scale: 1.02 }
            }
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0096C7] via-[#48CAE4] to-[#90E0EF] p-5 text-[#03161D] shadow-lg shadow-[#0096C7]/20"
          >
            <motion.div
              aria-hidden
              className="absolute -right-5 -top-8 size-28 rounded-full border-[15px] border-white/20"
              animate={
                reduce ? undefined : { rotate: 360 }
              }
              transition={{
                duration: 25,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            <Sparkles className="relative size-6" />

            <p className="relative mt-4 text-[10px] font-extrabold tracking-[0.2em] text-[#03161D]/60">
              YOUR NEXT CHAPTER
            </p>

            <h3 className="relative mt-2 text-xl font-black leading-tight">
              Every great sale starts with one listing.
            </h3>

            <p className="relative mt-2 text-xs leading-5 text-[#03161D]/70">
              Make yours count. Happy selling!
            </p>
          </motion.section>
        </motion.aside>
      </div>
    </motion.div>
  );
}