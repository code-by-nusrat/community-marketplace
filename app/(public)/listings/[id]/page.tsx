"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, ShieldCheck, Store, Tag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { dashboardApi, formatDate, formatMoney, paymentsApi, publicApi, type Listing } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState("");
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    publicApi
      .listing(id)
      .then((data) => {
        if (!cancelled) setListing(data.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load listing.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleBuy() {
    if (!listing) return;
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`);
      return;
    }
    const address = shippingAddress.trim();
    if (address.length < 5) {
      toast.error("Please enter a shipping address (at least 5 characters).");
      return;
    }
    setBuying(true);
    try {
      const created = await dashboardApi.createOrder({ listingId: listing._id, shippingAddress: address });
      const checkout = await paymentsApi.checkout(created.order._id);
      if (checkout.mode === "stripe" && checkout.checkoutUrl) {
        window.location.assign(checkout.checkoutUrl);
        return;
      }
      toast.success(checkout.message || "Payment completed.");
      router.push(`/dashboard/user/orders/${created.order._id}?payment=demo`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not complete purchase.");
    } finally {
      setBuying(false);
    }
  }

  if (loading) {
    return <main className="mx-auto max-w-7xl px-4 py-10"><div className="h-96 animate-pulse rounded-3xl bg-[#EDF4F6]" /></main>;
  }
  if (error || !listing) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Tag className="mx-auto h-10 w-10 text-[#9CC4CE]" />
        <h1 className="mt-4 text-2xl font-bold text-[#00252D]">Listing not available</h1>
        <p className="mt-2 text-sm text-slate-500">{error ?? "This listing could not be found."}</p>
        <Link
  href="/listings"
  className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[#002F39] px-4 text-sm font-medium text-white hover:bg-[#004653]"
>
  Back to listings
</Link>
      </main>
    );
  }

  const isOwner = session?.user?.id === listing.sellerId;
  const unavailable = listing.status === "sold" || listing.status === "pending" || listing.status === "rejected";

  return (
    <main className="min-h-screen bg-[#F6FAFB]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/listings" className="inline-flex items-center gap-2 text-sm font-semibold text-[#087F98] hover:underline"><ArrowLeft className="h-4 w-4" /> Back to listings</Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-[#E0E9EC] bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={listing.images[0] || "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1200&q=80"} alt={listing.title} className="aspect-[4/3] w-full object-cover" onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1200&q=80"; }} />
            </div>
            {listing.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {listing.images.slice(0, 4).map((img, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={img} alt="" className="aspect-square rounded-xl border border-[#E0E9EC] object-cover" />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-[#E8F9FC] text-[#087F98] hover:bg-[#E8F9FC]">{listing.condition}</Badge>
                {listing.isFeatured && <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-50">Featured</Badge>}
                <Badge variant="outline" className="border-[#D7E6EB] text-slate-600">{listing.status}</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#00252D]">{listing.title}</h1>
              <p className="mt-3 text-3xl font-extrabold text-[#0D8AA6]">{formatMoney(listing.price)}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#149BB5]" />{listing.location}</span>
                <span className="inline-flex items-center gap-1.5"><Store className="h-4 w-4 text-[#149BB5]" />{listing.sellerName || "Community seller"}</span>
                <span>{listing.views} views</span>
              </div>
            </div>

            <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="p-5">
                <h2 className="text-sm font-bold text-[#00252D]">Description</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{listing.description}</p>
                <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-[#F7FBFC] p-3"><p className="text-xs text-slate-500">Category</p><p className="mt-1 font-semibold text-[#00252D]">{listing.categoryName || "General"}</p></div>
                  <div className="rounded-xl bg-[#F7FBFC] p-3"><p className="text-xs text-slate-500">Posted</p><p className="mt-1 font-semibold text-[#00252D]">{formatDate(listing.createdAt)}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#D7EDF2] bg-[#F7FCFD] shadow-sm">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#00252D]"><ShieldCheck className="h-4 w-4 text-[#149BB5]" /> Secure purchase</div>
                {isOwner ? (
                  <p className="text-sm text-slate-600">This is your listing. You can manage it from your seller dashboard.</p>
                ) : unavailable ? (
                  <p className="text-sm text-slate-600">This listing is not available for purchase right now.</p>
                ) : !session?.user ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600">Sign in to buy this item securely.</p>
                    <Link
  href={`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`}
  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#002F39] px-4 text-sm font-medium text-white hover:bg-[#004653]"
>
  Sign in to buy
</Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-600">Shipping address</label>
                      <Textarea value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} placeholder="House, road, area, city" className="min-h-24 rounded-xl border-[#D7E6EB] bg-white" />
                    </div>
                    <Button onClick={() => void handleBuy()} disabled={buying} className="h-11 w-full rounded-xl bg-[#002F39] text-white hover:bg-[#004653] disabled:opacity-60">
                      {buying ? "Processing..." : "Buy now"}
                    </Button>
                    <p className="text-xs text-slate-500">The final amount is verified on the server before payment is confirmed.</p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
