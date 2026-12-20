"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ListingForm } from "@/components/dashboard/listing-form";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { publicApi, sellerApi, type Category } from "@/lib/dashboard-api";

export default function CreateListingPage() {
  const router = useRouter();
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
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
          NEW LISTING
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          List your item<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your listing stays pending until an admin approves it.
        </p>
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
            setError(err instanceof Error ? err.message : "Could not create the listing.");
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
