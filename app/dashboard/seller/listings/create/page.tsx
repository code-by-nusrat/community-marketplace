"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Camera, CheckCircle2, ClipboardCheck, DollarSign, Lightbulb, PenLine, Rocket, Tag } from "lucide-react";

import { ListingForm } from "@/components/dashboard/listing-form";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { publicApi, sellerApi, type Category } from "@/lib/dashboard-api";

const STEPS = [
  { icon: PenLine, title: "Fill in details", note: "Title, price, photos" },
  { icon: ClipboardCheck, title: "Admin review", note: "Usually quick" },
  { icon: Rocket, title: "Goes live", note: "Buyers can find it" },
];

const TIPS = [
  { icon: Camera, title: "Bright, clear photos", note: "Show the item from a few angles." },
  { icon: Tag, title: "A specific title", note: "Brand, model and size help buyers search." },
  { icon: DollarSign, title: "A fair price", note: "Check similar listings before you set it." },
  { icon: Lightbulb, title: "Be honest", note: "Mention scratches or missing parts up front." },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function CreateListingPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { user, isPending, isApprovedSeller } = useSellerAccess("/dashboard/seller/listings/create");
  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isApprovedSeller) return;
    publicApi
      .categories()
      .then((data) => setCategories(data.categories.filter((category) => category.isActive)))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load categories."));
  }, [isApprovedSeller]);

  if (isPending || !user) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }
  if (!isApprovedSeller) {
    return <p className="text-sm text-slate-500">Seller approval is required to create listings.</p>;
  }

  return (
    <motion.div className="mx-auto max-w-6xl space-y-6" variants={stagger} initial={reduce ? false : "hidden"} animate="show">
      {/* hero with the 3-step path */}
      <motion.section
        variants={rise}
        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#00404F] to-[#0A7F98] p-6 text-white shadow-lg shadow-[#00252D]/15 md:p-8"
      >
        <div aria-hidden className="absolute -top-20 -right-12 h-64 w-64 rounded-full bg-[#45C7DF]/20" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "18px 18px" }}
        />
        <div className="relative">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#7BE0F2]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
            </span>
            NEW LISTING
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">
            List your item<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Your listing stays pending until an admin approves it.
          </p>

          <ol className="mt-7 grid gap-3 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, note }, i) => (
              <motion.li
                key={title}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.12, duration: 0.45 }}
                className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm"
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-xl ${
                    i === 0 ? "bg-[#45C7DF] text-[#002F39]" : "bg-white/15 text-[#BFF3FB]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#7BE0F2]">STEP {i + 1}{i === 0 ? " · YOU ARE HERE" : ""}</p>
                  <p className="truncate text-sm font-bold">{title}</p>
                  <p className="truncate text-xs text-white/65">{note}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </motion.section>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_290px]">
        {/* the form itself is unchanged */}
        <motion.div variants={rise} className="min-w-0">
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
                setError(err instanceof Error ? err.message : "Could not create the listing.");
                setBusy(false);
              }
            }}
          />
        </motion.div>

        {/* tips */}
        <motion.aside variants={rise} className="space-y-5 lg:sticky lg:top-6">
          <section className="overflow-hidden rounded-3xl border border-[#D9EDF1] bg-white shadow-sm">
            <p className="flex items-center gap-2 bg-[#E8F9FC] px-5 py-3 text-[11px] font-bold tracking-[0.16em] text-[#087F98]">
              <Lightbulb className="h-3.5 w-3.5" /> TIPS FOR A GREAT LISTING
            </p>
            <ul className="space-y-4 p-5">
              {TIPS.map(({ icon: Icon, title, note }) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#002F39] text-[#45C7DF]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#00252D]">{title}</p>
                    <p className="text-xs leading-5 text-slate-500">{note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-3xl border border-[#D9EDF1] bg-[#F4FAFC] p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-[#00252D]">
              <CheckCircle2 className="h-4 w-4 text-[#159BB5]" /> What happens next
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-600">
              After you submit, your listing appears in <span className="font-semibold text-[#24434C]">My Listings</span> as pending.
              Once an admin approves it, it goes live for buyers.
            </p>
          </section>
        </motion.aside>
      </div>
    </motion.div>
  );
}