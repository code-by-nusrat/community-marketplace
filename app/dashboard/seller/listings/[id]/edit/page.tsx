"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ListingForm, type ListingFormValues } from "@/components/dashboard/listing-form";
import { useSellerAccess } from "@/components/dashboard/seller-access";
import { publicApi, sellerApi, type Category, type Listing } from "@/lib/dashboard-api";

export default function EditListingPage() {
  const router = useRouter();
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
    return <p className="text-sm text-red-700">{error}</p>;
  }
  if (!initial) {
    return <p className="text-sm text-slate-500">Loading listing details...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
          EDIT LISTING
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Update your item<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Changes to approved listings remain live until re-reviewed.</p>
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
            setError(err instanceof Error ? err.message : "Could not update the listing.");
            setBusy(false);
          }
        }}
      />
    </div>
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
