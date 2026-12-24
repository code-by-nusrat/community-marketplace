"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  DollarSign,
  Lightbulb,
  MapPin,
  PencilLine,
  RefreshCw,
  Tag,
  Sparkles,
  ShoppingBag,
  Waves,
} from "lucide-react";

import {
  ListingForm,
  type ListingFormValues,
} from "@/components/dashboard/listing-form";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import {
  publicApi,
  sellerApi,
  type Category,
  type Listing,
} from "@/lib/dashboard-api";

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
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

const TIPS = [
  {
    icon: Camera,
    title: "Make it eye-catching",
    text: "Use bright, clear photos to help users notice your product.",
    color: "bg-[#D9F7FC] text-[#0086A8]",
  },
  {
    icon: DollarSign,
    title: "Price it smartly",
    text: "Compare similar products to choose a competitive price.",
    color: "bg-[#DDF5FF] text-[#087BA8]",
  },
  {
    icon: Tag,
    title: "Add the details",
    text: "Include brand, size, condition and other useful information.",
    color: "bg-[#E4F9FA] text-[#087F86]",
  },
];

export default function EditListingPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { id } = useParams<{ id: string }>();

  const { user, isPending, isApprovedSeller } = useSellerAccess(
    `/dashboard/seller/listings/${id}/edit`
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [initial, setInitial] =
    useState<Partial<ListingFormValues> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApprovedSeller || !id) return;

    let cancelled = false;

    Promise.all([publicApi.categories(), sellerApi.myListings()])
      .then(([categoryData, listingData]) => {
        if (cancelled) return;

        setCategories(categoryData.categories);

        const target = listingData.data.find(
          (listing) => listing._id === id
        );

        if (!target) {
          setError("Listing not found or not owned by you.");
          return;
        }

        setInitial(toFormValues(target));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load the listing."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, isApprovedSeller]);

  if (isPending || !user) {
    return (
      <div className="grid min-h-60 place-items-center">
        <div className="flex flex-col items-center gap-3">
          <motion.div
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="grid size-12 place-items-center rounded-2xl bg-white text-[#0096C7] shadow-lg"
          >
            <RefreshCw className="size-6" />
          </motion.div>
          <p className="text-sm font-semibold text-[#03161D]">
            Preparing your listing...
          </p>
        </div>
      </div>
    );
  }

  if (!isApprovedSeller) {
    return (
      <div className="rounded-3xl border border-white/70 bg-white/80 p-8 text-center shadow-lg">
        <AlertTriangle className="mx-auto size-10 text-[#0096C7]" />
        <p className="mt-3 font-bold text-[#03161D]">
          Seller approval is required to edit listings.
        </p>
      </div>
    );
  }

  if (error && !initial) {
    return (
      <motion.div
        initial={reduce ? undefined : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-xl rounded-[2rem] border border-white/70 bg-white/90 px-6 py-14 text-center shadow-xl"
      >
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-[#D9F7FC] text-[#0086A8]">
          <AlertTriangle className="size-8" />
        </span>

        <h1 className="mt-5 text-2xl font-black text-[#03161D]">
          We couldn't open this listing
        </h1>

        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/seller/listings" />}
          className="mt-6 h-11 rounded-xl bg-[#0096C7] px-6 text-white hover:bg-[#087F98]"
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to my listings
        </Button>
      </motion.div>
    );
  }

  if (!initial) {
    return (
      <div className="mx-auto max-w-6xl space-y-5" aria-busy>
        <div className="h-56 animate-pulse rounded-[2rem] bg-white/60" />
        <div className="h-80 animate-pulse rounded-[2rem] bg-white/70" />
      </div>
    );
  }

  const cover = (initial.images ?? []).find(
    (src) => src && src.trim()
  );

  const categoryName = categories.find(
    (category) => category._id === initial.categoryId
  )?.name;

  return (
    <motion.div
      className="relative mx-auto max-w-7xl space-y-7 pb-8"
      variants={stagger}
      initial="hidden"
      animate="show"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-10 right-0 -z-10 h-72 w-72 rounded-full bg-white/40 blur-3xl" />
      <div className="pointer-events-none absolute top-[480px] -left-16 -z-10 size-64 rounded-full bg-[#90E0EF]/50 blur-3xl" />

      {/* Hero */}
      <motion.section
        variants={rise}
        className="group relative isolate overflow-hidden rounded-[2rem] border border-[#D7EEF4] bg-gradient-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 text-[#00252D] shadow-sm md:p-9"
      >
        {/* Animated background shapes */}
        <motion.div
          aria-hidden
          className="absolute -right-20 -top-28 -z-10 size-80 rounded-full border-[35px] border-[#48CAE4]/25"
          animate={
            reduce
              ? undefined
              : { rotate: 360, scale: [1, 1.08, 1] }
          }
          transition={{
            rotate: { duration: 35, repeat: Infinity, ease: "linear" },
            scale: { duration: 7, repeat: Infinity, ease: "easeInOut" },
          }}
        />

        <motion.div
          aria-hidden
          className="absolute -bottom-32 right-36 -z-10 size-64 rounded-full bg-[#48CAE4]/30 blur-3xl"
          animate={
            reduce ? undefined : { x: [0, 35, 0], y: [0, -20, 0] }
          }
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-[0.09]"
          style={{
            backgroundImage:
              "radial-gradient(#0096C7 1.5px, transparent 1.5px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative">
          <Link
            href="/dashboard/seller/listings"
            className="inline-flex items-center gap-2 rounded-full border border-[#BFE3EC] bg-white px-4 py-2 text-xs font-bold text-[#087F98] backdrop-blur-md transition hover:bg-[#E0F6FB] hover:text-[#00404F]"
          >
            <ArrowLeft className="size-3.5" />
            My listings
          </Link>

          <div className="mt-7 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <motion.div
                className="inline-flex items-center gap-2 rounded-full border border-[#BFE3EC] bg-white px-4 py-2 text-[11px] font-extrabold tracking-[0.2em] text-[#087F98]"
                animate={
                  reduce ? undefined : { y: [0, -4, 0] }
                }
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Sparkles className="size-4" />
                LISTING STUDIO
              </motion.div>

              <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
                Give your item
                <br />
                <span className="bg-gradient-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">
                  a fresh look.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">
                Make your listing stand out. Update the details,
                improve your photos and keep your marketplace presence fresh.
              </p>
            </div>

            <motion.div
              aria-hidden
              className="hidden size-36 shrink-0 items-center justify-center rounded-[2.5rem] border border-[#BFE3EC] bg-white shadow-2xl backdrop-blur-xl sm:flex"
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
              <div className="grid size-24 place-items-center rounded-[2rem] bg-gradient-to-br from-[#90E0EF] to-[#0096C7] shadow-lg">
                <PencilLine className="size-11 text-[#03161D]" />
              </div>
            </motion.div>
          </div>

          {/* Listing information */}
          <div className="mt-8 flex flex-wrap gap-2.5">
            {initial.title && (
              <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#BFE3EC] bg-white px-4 py-2 text-xs font-bold text-[#00252D] backdrop-blur-md">
                <ShoppingBag className="size-3.5 shrink-0 text-[#087F98]" />
                <span className="truncate">{initial.title}</span>
              </span>
            )}

            {initial.price && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#BFE3EC] bg-[#CAF0F8] px-4 py-2 text-xs font-bold text-[#00252D]">
                <DollarSign className="size-3.5 text-[#087F98]" />
                {initial.price}
              </span>
            )}

            {categoryName && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#BFE3EC] bg-white px-4 py-2 text-xs font-bold text-[#00252D]">
                <Tag className="size-3.5 text-[#087F98]" />
                {categoryName}
              </span>
            )}

            {initial.location && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#BFE3EC] bg-white px-4 py-2 text-xs font-bold text-[#00252D]">
                <MapPin className="size-3.5 text-[#087F98]" />
                {initial.location}
              </span>
            )}
          </div>
        </div>
      </motion.section>

      {/* Main content */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
        {/* Form */}
        <motion.div
          variants={rise}
          className="min-w-0 rounded-[2rem] border border-white/70 bg-white/90 p-3 shadow-[0_15px_45px_-25px_rgba(3,22,29,0.3)] backdrop-blur-xl sm:p-5"
        >
          <div className="mb-5 flex items-center gap-3 px-2 pt-2">
            <div className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-[#48CAE4] to-[#0096C7] text-white shadow-lg shadow-[#0096C7]/20">
              <PencilLine className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#03161D]">
                Edit listing details
              </h2>
              <p className="text-xs text-slate-500">
                Make your changes below
              </p>
            </div>
          </div>

          <ListingForm
            categories={categories}
            initial={initial}
            submitLabel="Save changes"
            busy={busy}
            error={error}
            onSubmit={async (values) => {
              setBusy(true);
              setError(null);

              try {
                await sellerApi.updateListing(id, values);
                router.push("/dashboard/seller/listings");
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Could not update the listing."
                );
                setBusy(false);
              }
            }}
          />
        </motion.div>

        {/* Sidebar */}
        <motion.aside
          variants={rise}
          className="space-y-5 lg:sticky lg:top-6"
        >
          {/* Current cover */}
          <motion.section
            whileHover={reduce ? undefined : { y: -5 }}
            transition={{ duration: 0.25 }}
            className="group overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_15px_40px_-20px_rgba(3,22,29,0.3)]"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-[#CAF0F8] to-[#EAF9FC] px-5 py-4 text-[#00252D]">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#087F98]">
                  YOUR PRODUCT
                </p>
                <h2 className="mt-1 text-sm font-black">
                  Current cover
                </h2>
              </div>

              <motion.div
                animate={
                  reduce ? undefined : { rotate: [0, 10, -10, 0] }
                }
                transition={{
                  duration: 4,
                  repeat: Infinity,
                }}
              >
                <Camera className="size-6 text-[#087F98]" />
              </motion.div>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#D9F7FC] via-[#B5EDF6] to-[#90E0EF]">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cover}
                  alt=""
                  className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#0096C7]">
                  <Camera className="size-12" />
                  <p className="text-xs font-bold">No cover image</p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03161D]/70 to-transparent p-4 pt-12">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-md">
                  <Waves className="size-3.5" />
                  Saved product image
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-5 py-4 text-xs font-medium text-slate-500">
              <RefreshCw className="size-4 text-[#0096C7]" />
              Shows the currently saved version
            </div>
          </motion.section>

          {/* Quick tips */}
          <section className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-[0_15px_40px_-20px_rgba(3,22,29,0.3)] backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-[#48CAE4] to-[#0096C7] text-white shadow-md">
                <Lightbulb className="size-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-[#03161D]">
                  Seller's corner
                </h2>
                <p className="text-[11px] text-slate-500">
                  Little improvements, better results.
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-3">
              {TIPS.map(({ icon: Icon, title, text, color }, index) => (
                <motion.li
                  key={title}
                  initial={
                    reduce ? undefined : { opacity: 0, x: 15 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.25 + index * 0.12,
                    duration: 0.4,
                  }}
                  whileHover={reduce ? undefined : { x: 5 }}
                  className="flex gap-3 rounded-2xl border border-[#D9F3F8] bg-[#F5FCFD] p-3 transition-colors hover:bg-[#EAF9FC]"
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
                      {text}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </section>

          {/* Small motivational card */}
          <motion.div
            whileHover={reduce ? undefined : { scale: 1.02 }}
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0096C7] to-[#48CAE4] p-5 text-white shadow-lg shadow-[#0096C7]/20"
          >
            <Sparkles className="absolute -right-3 -top-3 size-24 rotate-12 text-white/15" />

            <p className="relative text-[10px] font-extrabold tracking-[0.2em] text-[#03161D]/70">
              A LITTLE REMINDER
            </p>

            <p className="relative mt-3 text-lg font-black leading-snug">
              Great listings start with great details.
            </p>

            <p className="relative mt-2 text-xs leading-5 text-[#03161D]/75">
              Take a moment to make every detail count.
            </p>
          </motion.div>
        </motion.aside>
      </div>
    </motion.div>
  );
}

function toFormValues(listing: Listing): ListingFormValues {
  return {
    title: listing.title,
    description: listing.description,
    images: listing.images.filter(Boolean),
    price: String(listing.price),
    categoryId: listing.categoryId,
    condition: listing.condition,
    location: listing.location,
  };
}