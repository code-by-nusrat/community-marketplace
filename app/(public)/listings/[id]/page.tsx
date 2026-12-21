"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Eye,
  Layers,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { dashboardApi, formatDate, formatMoney, paymentsApi, publicApi, type Listing } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1200&q=80";

const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  active: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-100 text-amber-700 ring-amber-200",
  sold: "bg-rose-100 text-rose-700 ring-rose-200",
  rejected: "bg-slate-200 text-slate-600 ring-slate-300",
};

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState("");
  const [buying, setBuying] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    publicApi
      .listing(id)
      .then((data) => {
        if (!cancelled) {
          setListing(data.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load listing.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setLoadedId(id);
        }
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

  if (loading || loadedId !== id) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-4/3 animate-pulse rounded-[2rem] bg-linear-to-br from-[#D9F3F8] to-[#FFF1D6]" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-[#D9F3F8]" />
            <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-[#EDF4F6]" />
            <div className="h-10 w-1/3 animate-pulse rounded-2xl bg-[#FFF1D6]" />
            <div className="h-48 animate-pulse rounded-3xl bg-[#EDF4F6]" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-gradient-to-br from-[#F6FAFB] via-[#EAF9FC] to-[#FFF4DD] px-4 py-16 text-center">
        <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-[#45C7DF]/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-64 w-64 rounded-full bg-[#F59E0B]/25 blur-3xl" />
        <div className="relative max-w-md rounded-3xl border border-white/70 bg-white/70 p-10 shadow-xl backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#45C7DF] to-[#087F98] text-white shadow-lg shadow-[#087F98]/30">
            <Tag className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#00252D]">Listing not available</h1>
          <p className="mt-2 text-sm text-slate-500">{error ?? "This listing could not be found."}</p>
          <Link
            href="/listings"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#002F39] to-[#087F98] px-5 text-sm font-medium text-white shadow-lg shadow-[#087F98]/30 transition hover:-translate-y-0.5"
          >
            Back to listings
          </Link>
        </div>
      </main>
    );
  }

  const isOwner = session?.user?.id === listing.sellerId;
  const unavailable = listing.status === "sold" || listing.status === "pending" || listing.status === "rejected";
  const images = listing.images.length > 0 ? listing.images : [FALLBACK_IMAGE];
  const mainImage = images[activeImage] ?? images[0];
  const statusStyle = STATUS_STYLES[listing.status] ?? "bg-sky-100 text-sky-700 ring-sky-200";

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F6FAFB] via-[#EAF9FC] to-[#FFF8E8]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#45C7DF]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[#F59E0B]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-[#087F98]/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/listings"
          className="inline-flex items-center gap-2 rounded-full border border-[#B9E8F0] bg-white/80 px-4 py-2 text-sm font-semibold text-[#087F98] shadow-sm backdrop-blur transition hover:-translate-x-0.5 hover:bg-[#EAF9FC]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* LEFT: gallery */}
          <div className="space-y-4">
            <div className="group relative overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-[0_25px_60px_-20px_rgba(0,47,57,0.35)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mainImage}
                alt={listing.title}
                className="aspect-4/3 w-full object-cover transition duration-700 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002F39]/40 via-transparent to-transparent" />

              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                {listing.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-3 py-1 text-xs font-bold text-white shadow-lg">
                    <Sparkles className="h-3.5 w-3.5" /> Featured
                  </span>
                )}
                <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 backdrop-blur ${statusStyle}`}>
                  {listing.status}
                </span>
              </div>

              <div className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                <Eye className="h-3.5 w-3.5" /> {listing.views} views
              </div>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.slice(0, 4).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`overflow-hidden rounded-2xl border-2 transition hover:-translate-y-0.5 ${
                      i === activeImage
                        ? "border-[#45C7DF] shadow-lg shadow-[#45C7DF]/40 ring-2 ring-[#45C7DF]/30"
                        : "border-white opacity-80 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: ShieldCheck, label: "Secure payment", color: "from-[#45C7DF] to-[#087F98]" },
                { icon: Truck, label: "Delivered to you", color: "from-[#FBBF24] to-[#D97706]" },
                { icon: BadgeCheck, label: "Community verified", color: "from-[#34D399] to-[#059669]" },
              ].map(({ icon: Icon, label, color }) => (
                <div key={label} className="flex flex-col items-center gap-2 rounded-2xl border border-white/80 bg-white/70 p-3 text-center shadow-sm backdrop-blur">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-[#00252D]">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: details */}
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center rounded-full bg-[#E8F9FC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#087F98] ring-1 ring-[#B9E8F0]">
                {listing.condition}
              </span>
              <h1 className="mt-4 text-3xl font-black tracking-tight text-[#00252D] sm:text-4xl">
                {listing.title}
                <span className="text-[#F59E0B]">.</span>
              </h1>

              <p className="mt-3 bg-gradient-to-r from-[#087F98] via-[#149BB5] to-[#45C7DF] bg-clip-text text-4xl font-black text-transparent">
                {formatMoney(listing.price)}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium text-slate-600 shadow-sm ring-1 ring-[#E0E9EC]">
                  <MapPin className="h-4 w-4 text-[#F59E0B]" />
                  {listing.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium text-slate-600 shadow-sm ring-1 ring-[#E0E9EC]">
                  <Store className="h-4 w-4 text-[#149BB5]" />
                  {listing.sellerName || "Community seller"}
                </span>
              </div>
            </div>

            {/* Description card */}
            <div className="rounded-3xl border border-white/80 bg-white/80 p-6 shadow-[0_15px_40px_-20px_rgba(0,47,57,0.25)] backdrop-blur">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#00252D]">
                <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#45C7DF] to-[#F59E0B]" />
                Description
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{listing.description}</p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-gradient-to-br from-[#E8F9FC] to-white p-4 ring-1 ring-[#D7EDF2]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#087F98]">
                    <Layers className="h-3.5 w-3.5" /> Category
                  </p>
                  <p className="mt-1.5 font-bold text-[#00252D]">{listing.categoryName || "General"}</p>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-[#FFF4DD] to-white p-4 ring-1 ring-[#FDE6B0]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                    <CalendarDays className="h-3.5 w-3.5" /> Posted
                  </p>
                  <p className="mt-1.5 font-bold text-[#00252D]">{formatDate(listing.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Purchase card */}
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#00505F] to-[#087F98] p-6 text-white shadow-[0_25px_50px_-15px_rgba(0,47,57,0.55)]">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#45C7DF]/30 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-[#F59E0B]/25 blur-2xl" />

              <div className="relative space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                    <ShieldCheck className="h-4 w-4 text-[#7EE3F5]" />
                  </span>
                  Secure purchase
                </div>

                {isOwner ? (
                  <p className="text-sm text-white/80">This is your listing. You can manage it from your seller dashboard.</p>
                ) : unavailable ? (
                  <p className="rounded-2xl bg-white/10 p-4 text-sm text-white/90 ring-1 ring-white/20">
                    This listing is not available for purchase right now.
                  </p>
                ) : !session?.user ? (
                  <div className="space-y-3">
                    <p className="text-sm text-white/80">Sign in to buy this item securely.</p>
                    <Link
                      href={`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#FBBF24] to-[#F59E0B] px-4 text-sm font-bold text-[#00252D] shadow-lg shadow-[#F59E0B]/40 transition hover:-translate-y-0.5"
                    >
                      <Lock className="h-4 w-4" /> Sign in to buy
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-white/80">Shipping address</label>
                      <Textarea
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="House, road, area, city"
                        className="min-h-24 rounded-xl border-white/20 bg-white text-[#00252D] placeholder:text-slate-400"
                      />
                    </div>
                    <Button
                      onClick={() => void handleBuy()}
                      disabled={buying}
                      className="h-12 w-full rounded-xl bg-linear-to-r from-[#FBBF24] to-[#F59E0B] text-base font-bold text-[#00252D] shadow-lg shadow-[#F59E0B]/40 transition hover:-translate-y-0.5 hover:from-[#FCD34D] hover:to-[#FBBF24] disabled:opacity-60"
                    >
                      {buying ? "Processing..." : `Buy now · ${formatMoney(listing.price)}`}
                    </Button>
                    <p className="text-xs text-white/70">
                      The final amount is verified on the server before payment is confirmed.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}