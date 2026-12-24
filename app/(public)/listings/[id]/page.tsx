"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Eye,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Truck,
} from "lucide-react";

import {
  isSoldOut,
  notifyListingSold,
  SOLD_OUT_MESSAGE,
  SoldOutBadge,
  useListingSoldState,
  usePurchasePermission,
} from "@/components/marketplace/listing-availability";
import { WishlistButton } from "@/components/marketplace/wishlist-button";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { dashboardApi, formatDate, formatMoney, messagesApi, paymentsApi, publicApi, type Listing } from "@/lib/dashboard-api";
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
  const permission = usePurchasePermission();
  const soldEvent = useListingSoldState(id);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState("");
  const [buying, setBuying] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const still = Boolean(useReducedMotion());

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
    if (!permission.canPurchase) {
      toast.error(permission.reason ?? "You are not allowed to purchase products.");
      return;
    }
    if (isSoldOut(listing.status) || soldEvent) {
      toast.error(SOLD_OUT_MESSAGE);
      return;
    }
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
      notifyListingSold(listing._id);
      const refreshed = await publicApi.listing(listing._id).catch(() => null);
      if (refreshed) setListing(refreshed.data);
      toast.success(checkout.message || "Payment completed.");
      router.push(`/dashboard/user/orders/${created.order._id}?payment=demo`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not complete purchase.");
    } finally {
      setBuying(false);
    }
  }

  async function handleMessageSeller() {
    if (!listing) return;
    if (!session?.user) {
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`);
      return;
    }
    setMessaging(true);
    try {
      const { conversation } = await messagesApi.openForListing(listing._id);
      router.push(
  `/dashboard/user/messages?conversation=${encodeURIComponent(conversation._id)}`
);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open the conversation.");
    } finally {
      setMessaging(false);
    }
  }

  if (loading || loadedId !== id) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-4/3 animate-pulse rounded-4xl bg-linear-to-br from-cyan-100 via-pink-100 to-amber-100" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-cyan-100" />
            <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-pink-100" />
            <div className="h-10 w-1/3 animate-pulse rounded-2xl bg-amber-100" />
            <div className="h-48 animate-pulse rounded-3xl bg-violet-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-linear-to-br from-[#E8F3F5] via-white to-[#F9F4EB] px-4 py-16 text-center">
        <motion.div
          initial={still ? false : { opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md rounded-3xl rounded-tr-none bg-white p-10 shadow-2xl"
        >
          <motion.div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl rounded-tr-none bg-linear-to-br from-[#AD6279] to-[#8B7BAE] text-white shadow-lg"
            animate={still ? undefined : { rotate: [-16, 16, -16], y: [0, -8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Tag className="h-9 w-9" />
          </motion.div>
          <h1 className="mt-5 text-2xl font-black text-[#00252D]">Listing not available</h1>
          <p className="mt-2 text-sm text-slate-500">{error ?? "This listing could not be found."}</p>
          <Link href="/listings" className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-linear-to-r from-[#3D879C] to-[#6BAFBD] px-6 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1">
            Back to listings
          </Link>
        </motion.div>
      </main>
    );
  }

  const isOwner = session?.user?.id === listing.sellerId;
  const sold = isSoldOut(listing.status) || soldEvent;
  const unavailable = listing.status === "pending" || listing.status === "rejected";
  const images = listing.images.length > 0 ? listing.images : [FALLBACK_IMAGE];
  const mainImage = images[activeImage] ?? images[0];
  const statusStyle = STATUS_STYLES[listing.status] ?? "bg-sky-100 text-sky-700 ring-sky-200";

  const rise = (delay: number) => ({
    initial: still ? false : ({ opacity: 0, y: 30 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { type: "spring" as const, stiffness: 120, damping: 15, delay },
  });

  return (
    <main className="relative min-h-screen overflow-hidden bg-linear-to-br from-[#E8F3F5] via-white to-[#F9F4EB]">
      {["-top-24 -left-24 bg-cyan-200/35", "top-1/3 -right-24 bg-rose-200/30", "-bottom-24 left-1/4 bg-amber-200/30", "top-1/2 left-1/2 bg-violet-200/25"].map((blob, index) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute h-96 w-96 rounded-full blur-3xl ${blob}`}
          animate={still ? undefined : { x: [0, 90, -70, 0], y: [0, -70, 50, 0], scale: [1, 1.2, 0.9, 1] }}
          transition={{ duration: 10 + index * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/listings" className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#087F98] shadow-md">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1.5" /> Back to listings
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* LEFT: gallery */}
          <motion.div {...rise(0)} className="space-y-4">
            <div className="rounded-4xl rounded-tr-none bg-linear-to-br from-[#3D879C] via-[#7A76A3] to-[#AD6279] p-1.5 shadow-2xl shadow-slate-500/15">
              <div className="group relative aspect-4/3 overflow-hidden rounded-[1.65rem] rounded-tr-none bg-white">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={mainImage}
                    src={mainImage}
                    alt={listing.title}
                    initial={still ? false : { opacity: 0, scale: 1.2 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                </AnimatePresence>
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-20 -skew-x-12 bg-white/30 blur-md"
                  animate={still ? undefined : { left: ["-30%", "130%"] }}
                  transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 4 }}
                />

                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  {listing.isFeatured && (
                    <motion.span
                      className="inline-flex items-center gap-1 rounded-full bg-linear-to-r from-[#C29455] to-[#CFA968] px-3 py-1 text-xs font-bold text-white shadow-lg"
                      animate={still ? undefined : { y: [0, -5, 0], scale: [1, 1.08, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Featured
                    </motion.span>
                  )}
                  {sold ? (
                    <SoldOutBadge className="px-4 py-1.5 text-sm" />
                  ) : (
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${statusStyle}`}>
                      {listing.status}
                    </span>
                  )}
                </div>

                {sold && (
                  <div className="pointer-events-none absolute inset-0 bg-[#00252D]/20" aria-hidden />
                )}

                <div className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  <Eye className="h-3.5 w-3.5" /> {listing.views} views
                </div>
              </div>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.slice(0, 4).map((img, i) => (
                  <motion.button
                    key={i}
                    type="button"
                    aria-label={`Show photo ${i + 1}`}
                    onClick={() => setActiveImage(i)}
                    whileHover={still ? undefined : { y: -6, rotate: i % 2 ? 4 : -4 }}
                    whileTap={{ scale: 0.92 }}
                    className={`overflow-hidden rounded-2xl rounded-tr-none border-4 transition ${
                      i === activeImage ? "border-[#AD6279] shadow-lg shadow-slate-500/15" : "border-white opacity-80 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" className="aspect-square w-full object-cover" />
                  </motion.button>
                ))}
              </div>
            )}

            {/* Trust strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: ShieldCheck, label: "Secure payment", color: "from-[#3D879C] to-[#6BAFBD]" },
                { icon: Truck, label: "Delivered to you", color: "from-[#BF825C] to-[#CFA968]" },
                { icon: BadgeCheck, label: "Community verified", color: "from-[#4C8673] to-[#76AD9C]" },
              ].map(({ icon: Icon, label, color }, index) => (
                <motion.div
                  key={label}
                  {...rise(0.3 + index * 0.12)}
                  className={`flex flex-col items-center gap-2 rounded-2xl bg-linear-to-br ${color} p-3 text-center text-white shadow-lg`}
                >
                  <motion.span
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#00252D] shadow"
                    animate={still ? undefined : index === 1 ? { x: [-8, 8, -8] } : { rotate: [0, -12, 12, 0], scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, delay: index * 0.3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Icon className="h-5 w-5" />
                  </motion.span>
                  <span className="text-xs font-bold">{label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT: details */}
          <div className="space-y-5">
            <motion.div {...rise(0.1)}>
              <span className="inline-flex items-center rounded-full bg-linear-to-r from-[#6F659C] to-[#8B7BAE] px-3 py-1 text-xs font-bold tracking-wider text-white uppercase shadow-md">
                {listing.condition}
              </span>
              <div className="mt-4 flex items-start justify-between gap-4">
                <h1 className="min-w-0 text-3xl font-black tracking-tight wrap-anywhere text-[#00252D] sm:text-4xl">
                  {listing.title}
                  <span className="text-[#C29455]">.</span>
                </h1>
                <WishlistButton listingId={listing._id} className="!h-12 !w-12 shrink-0" />
              </div>

              <motion.p
                className="mt-4 inline-flex origin-left items-center rounded-2xl rounded-tr-none bg-linear-to-r from-[#AD6279] to-[#BF825C] py-2 pr-6 pl-10 text-3xl font-black text-white shadow-xl shadow-slate-500/15 sm:text-4xl"
                style={{ position: "relative" }}
                animate={still ? undefined : { rotate: [-2.5, 2.5, -2.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <span aria-hidden className="absolute left-3.5 h-3.5 w-3.5 rounded-full bg-white" />
                {formatMoney(listing.price)}
              </motion.p>

              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium text-slate-600 shadow-sm">
                  <MapPin className="h-4 w-4 text-[#C29455]" />
                  {listing.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-medium text-slate-600 shadow-sm">
                  <Store className="h-4 w-4 text-[#149BB5]" />
                  {listing.sellerName || "Community seller"}
                </span>
              </div>

              {!isOwner && !sold && (
                <Button
                  onClick={() => void handleMessageSeller()}
                  disabled={messaging}
                  className="mt-4 h-11 rounded-full bg-linear-to-r from-[#3D879C] to-[#6BAFBD] px-6 font-bold text-white shadow-lg shadow-slate-500/15 transition hover:-translate-y-1"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  {messaging ? "Opening chat..." : "Message seller"}
                </Button>
              )}
            </motion.div>

            {/* Description card */}
            <motion.div {...rise(0.25)} className="rounded-3xl bg-white p-6 shadow-xl shadow-cyan-900/10">
              <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-[#00252D] uppercase">
                <span className="h-4 w-1.5 rounded-full bg-linear-to-b from-[#3D879C] to-[#AD6279]" />
                Description
              </h2>
              <p className="mt-3 text-sm leading-7 wrap-anywhere whitespace-pre-line text-slate-600">{listing.description}</p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl rounded-tr-none bg-linear-to-br from-[#E8F3F5] to-[#F1EBFF] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#6F659C]">
                    <Layers className="h-3.5 w-3.5" /> Category
                  </p>
                  <p className="mt-1.5 font-black text-[#00252D]">{listing.categoryName || "General"}</p>
                </div>
                <div className="rounded-2xl rounded-tr-none bg-linear-to-br from-[#F9F4EB] to-[#FDE8F3] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#C2410C]">
                    <CalendarDays className="h-3.5 w-3.5" /> Posted
                  </p>
                  <p className="mt-1.5 font-black text-[#00252D]">{formatDate(listing.createdAt)}</p>
                </div>
              </div>
            </motion.div>

            {/* Purchase card */}
            <motion.div id="purchase" {...rise(0.4)} className="rounded-3xl bg-linear-to-br from-[#3D879C] via-[#7A76A3] to-[#AD6279] p-1.5 shadow-2xl shadow-slate-500/15">
              <div className="space-y-4 rounded-[1.25rem] bg-white p-5">
                <div className="flex items-center gap-2 text-sm font-black text-[#00252D]">
                  <motion.span
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-[#4C8673] to-[#76AD9C] text-white"
                    animate={still ? undefined : { scale: [1, 1.15, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  >
                    <ShieldCheck className="h-5 w-5" />
                  </motion.span>
                  Secure purchase
                </div>

                {isOwner ? (
                  <p className="rounded-2xl bg-cyan-50 p-4 text-sm text-slate-600">This is your listing. You can manage it from your seller dashboard.</p>
                ) : sold ? (
                  <div className="space-y-3">
                    <SoldOutBadge className="px-4 py-1.5 text-xs" />
                    <p className="rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">
                      {SOLD_OUT_MESSAGE}
                    </p>
                    <Button
                      disabled
                      aria-disabled="true"
                      className="h-13 w-full cursor-not-allowed rounded-full bg-slate-200 text-base font-bold text-slate-500 shadow-none opacity-100"
                    >
                      Buy now · SOLD OUT
                    </Button>
                  </div>
                ) : permission.isAdmin || permission.isBlockedSeller ? (
                  <div className="space-y-3">
                    <p className="rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">
                      {permission.reason} This product is not purchasable from this account.
                    </p>
                    <Button
                      disabled
                      aria-disabled="true"
                      className="h-13 w-full cursor-not-allowed rounded-full bg-slate-200 text-base font-bold text-slate-500 shadow-none opacity-100"
                    >
                      Not purchasable
                    </Button>
                  </div>
                ) : unavailable ? (
                  <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">This listing is not available for purchase right now.</p>
                ) : !session?.user ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600">Sign in to buy this item securely.</p>
                    <Link
                      href={`/login?next=${encodeURIComponent(`/listings/${listing._id}`)}`}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#BF825C] to-[#AD6279] px-4 text-sm font-bold text-white shadow-lg shadow-slate-500/15 transition hover:-translate-y-1"
                    >
                      <Lock className="h-4 w-4" /> Sign in to buy
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label htmlFor="shipping-address" className="text-xs font-bold text-slate-600">Shipping address</label>
                      <Textarea
                        id="shipping-address"
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="House, road, area, city"
                        className="min-h-24 rounded-2xl border-2 border-cyan-100 bg-[#F6FCFD] text-[#00252D] placeholder:text-slate-400"
                      />
                    </div>
                    <motion.div whileHover={still ? undefined : { scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                      <Button
                        onClick={() => void handleBuy()}
                        disabled={buying}
                        className="h-13 w-full rounded-full bg-linear-to-r from-[#BF825C] to-[#AD6279] text-base font-bold text-white shadow-lg shadow-slate-500/15 hover:brightness-110 disabled:opacity-60"
                      >
                        {buying ? "Processing..." : `Buy now · ${formatMoney(listing.price)}`}
                      </Button>
                    </motion.div>
                    <p className="text-xs text-slate-500">The final amount is verified on the server before payment is confirmed.</p>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  );
}