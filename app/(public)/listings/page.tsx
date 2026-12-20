import { Suspense } from "react";

import { ListingsCatalog } from "@/components/marketplace/listings-catalog";

export default function ListingsPage() {
  return (
    <main className="min-h-screen bg-[#F6FAFB]">
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><div className="h-10 w-56 animate-pulse rounded bg-[#E6EFF2]" /><div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#EDF4F6]" />)}</div></div>}>
        <ListingsCatalog />
      </Suspense>
    </main>
  );
}
