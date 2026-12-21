"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { AlertTriangle, ArrowLeft, Camera, DollarSign, Lightbulb, MapPin, PencilLine, RefreshCw, Tag } from "lucide-react";

import { ListingForm, type ListingFormValues } from "@/components/dashboard/listing-form";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import { publicApi, sellerApi, type Category, type Listing } from "@/lib/dashboard-api";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const TIPS = [
  { icon: Camera, title: "Fresh photos sell", text: "Replace blurry or dark pictures with bright, close-up shots.", tone: "bg-sky-100 text-sky-700" },
  { icon: DollarSign, title: "Check your price", text: "Compare with similar listings before you change it.", tone: "bg-emerald-100 text-emerald-700" },
  { icon: Tag, title: "Be specific", text: "Mention brand, size, age and any flaws in the description.", tone: "bg-amber-100 text-amber-700" },
];

export default function EditListingPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { id } = useParams<{ id: string }>();
  const { user, isPending, isApprovedSeller } = useSellerAccess(`/dashboard/seller/listings/${id}/edit`);
  const [categories, setCategories] = useState<Category[]>([]);
  const [initial, setInitial] = useState<Partial<ListingFormValues> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApprovedSeller || !id) return;
    let cancelled = false;
    Promise.all([publicApi.categories(), sellerApi.myListings()])
      .then(([categoryData, listingData]) => {
        if (cancelled) return;
        setCategories(categoryData.categories);
        const target = listingData.data.find((listing) => listing._id === id);
        if (!target) {
          setError("Listing not found or not owned by you.");
          return;
        }
        setInitial(toFormValues(target));
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load the listing.");
      });
    return () => {
      cancelled = true;
    };
  }, [id, isApprovedSeller]);

  if (isPending || !user) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }
  if (!isApprovedSeller) {
    return <p className="text-sm text-slate-500">Seller approval is required to edit listings.</p>;
  }
  if (error && !initial) {
    return (
      <div className="mx-auto max-w-xl py-14 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-red-100 text-red-600">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-[#00252D]">We could not open this listing</h1>
        <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/seller/listings" />}
          className="mt-6 h-11 rounded-xl bg-[#002F39] px-6 text-white hover:bg-[#004653]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to my listings
        </Button>
      </div>
    );
  }
  if (!initial) {
    return (
      <div className="mx-auto max-w-4xl space-y-4" aria-busy>
        <div className="h-44 animate-pulse rounded-3xl bg-[#E3F1F4]" />
        <div className="h-72 animate-pulse rounded-3xl bg-[#EEF4F6]" />
      </div>
    );
  }

  const cover = (initial.images ?? []).find((src) => src && src.trim());
  const categoryName = categories.find((c) => c._id === initial.categoryId)?.name;

  return (
    <motion.div className="mx-auto max-w-6xl space-y-6" variants={stagger} initial="hidden" animate="show">
      {/* hero */}
      <motion.section
        variants={rise}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#00404F] to-[#0A7F98] p-6 text-white shadow-lg shadow-[#00252D]/15 md:p-8"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-10 h-64 w-64 rounded-full bg-[#45C7DF]/25 blur-3xl"
          animate={reduce ? undefined : { x: [0, -30, 0], y: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "18px 18px" }}
        />
        <div className="relative">
          <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7BE0F2] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> My listings
          </Link>
          <p className="mt-4 flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#7BE0F2]">
            <PencilLine className="h-4 w-4" /> EDIT LISTING
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">
            Update your item<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">Changes to approved listings remain live until re-reviewed.</p>

          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
            {initial.title ? <span className="max-w-full truncate rounded-full bg-white/15 px-3 py-1">{initial.title}</span> : null}
            {initial.price ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/25 px-3 py-1 text-emerald-100">
                <DollarSign className="h-3.5 w-3.5" />{initial.price}
              </span>
            ) : null}
            {categoryName ? <span className="rounded-full bg-amber-400/25 px-3 py-1 text-amber-100">{categoryName}</span> : null}
            {initial.location ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/25 px-3 py-1 text-sky-100">
                <MapPin className="h-3.5 w-3.5" />{initial.location}
              </span>
            ) : null}
          </div>
        </div>
      </motion.section>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        <motion.div variants={rise} className="min-w-0">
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
                setError(err instanceof Error ? err.message : "Could not update the listing.");
                setBusy(false);
              }
            }}
          />
        </motion.div>

        <motion.aside variants={rise} className="space-y-5 lg:sticky lg:top-6">
          <section className="overflow-hidden rounded-3xl border border-[#D9EDF1] bg-white shadow-sm">
            <p className="bg-[#E8F9FC] px-5 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#087F98]">CURRENT COVER</p>
            <div className="relative aspect-4/3 bg-linear-to-br from-[#E1F3F7] to-[#BFE9F1]">
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 grid place-items-center text-[#159BB5]">
                  <Camera className="h-10 w-10" />
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 px-5 py-3 text-xs text-slate-500">
              <RefreshCw className="h-3.5 w-3.5 text-[#159BB5]" /> Shows the saved version
            </div>
          </section>

          <section className="rounded-3xl border border-[#D9EDF1] bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#00252D]">
              <Lightbulb className="h-4 w-4 text-amber-500" /> Quick tips
            </h2>
            <ul className="mt-4 space-y-4">
              {TIPS.map(({ icon: Icon, title, text, tone }) => (
                <li key={title} className="flex gap-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#00252D]">{title}</p>
                    <p className="text-xs leading-5 text-slate-500">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </motion.aside>
      </div>
    </motion.div>
  );
}

function toFormValues(listing: Listing): ListingFormValues {
  return {
    title: listing.title,
    description: listing.description,
    images: listing.images.length ? listing.images : [""],
    price: String(listing.price),
    categoryId: listing.categoryId,
    condition: listing.condition,
    location: listing.location,
  };
}