
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Eye, Heart, MapPin, TrendingDown } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  formatMoney,
  publicApi,
  wishlistApi,
  type Listing,
  type WishlistItem,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";
import {
  AvailabilityChip,
  isSoldOut,
  LISTING_SOLD_EVENT,
  SoldOutBadge,
} from "./listing-availability";

type SavedEntry = {
  listing: Listing;
  priceAtSave?: number;
  priceDrop?: number;
};

// Cards rotate through these accents.
const accents = [
  {
    bar: "from-[#0096C7] to-[#48CAE4]",
    tint: "bg-sky-50",
    border: "border-sky-200",
  },
  {
    bar: "from-emerald-500 to-teal-400",
    tint: "bg-emerald-50",
    border: "border-emerald-200",
  },
  {
    bar: "from-amber-500 to-orange-400",
    tint: "bg-amber-50",
    border: "border-amber-200",
  },
  {
    bar: "from-violet-500 to-fuchsia-400",
    tint: "bg-violet-50",
    border: "border-violet-200",
  },
];

const GUEST_WISHLIST_KEY = "wishlist:guest";

function getGuestWishlist(): string[] {
  try {
    const value = localStorage.getItem(GUEST_WISHLIST_KEY);
    const parsed: unknown = JSON.parse(value ?? "[]");

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (id): id is string =>
        typeof id === "string" && /^[a-f\d]{24}$/i.test(id),
    );
  } catch {
    return [];
  }
}

function WishlistCard({
  entry,
  accent,
  onRemove,
}: {
  entry: SavedEntry;
  accent: (typeof accents)[number];
  onRemove: (id: string) => void;
}) {
  const { listing, priceAtSave, priceDrop } = entry;
  const href = `/listings/${listing._id}`;
  const sold = isSoldOut(listing.status);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border-2 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${accent.border} ${accent.tint} ${sold ? "opacity-80" : ""}`}
    >
      <div className={`h-1.5 bg-linear-to-r ${accent.bar}`} />

      <div className="relative m-2 h-36 overflow-hidden rounded-xl bg-white">
        {listing.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full place-items-center text-3xl font-black text-slate-300">
            {listing.title.charAt(0)}
          </span>
        )}

        {sold && (
          <div
            className="pointer-events-none absolute inset-0 bg-[#00252D]/25"
            aria-hidden
          />
        )}

        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
          <span
            className={`rounded-full bg-linear-to-r px-2.5 py-0.5 text-[11px] font-bold text-white capitalize ${accent.bar}`}
          >
            {listing.condition.replace("-", " ")}
          </span>

          {sold && <SoldOutBadge className="px-2.5 py-0.5 text-[11px]" />}
        </div>

        <button
          type="button"
          onClick={() => onRemove(listing._id)}
          aria-label={`Remove ${listing.title} from wishlist`}
          title="Remove from wishlist"
          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-white text-rose-500 shadow transition hover:scale-110"
        >
          <Heart className="h-4 w-4 fill-current" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3">
        <h2 className="truncate text-sm font-extrabold text-[#00252D]">
          {listing.title}
        </h2>

        <AvailabilityChip
          status={sold ? "sold" : listing.status}
          className="w-fit"
        />

        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </span>

          <span className="flex shrink-0 items-center gap-1">
            <Eye className="h-3 w-3" />
            {listing.views}
          </span>
        </div>

        {priceDrop && priceDrop > 0 ? (
          <p className="flex items-center gap-1 rounded-lg bg-rose-100 px-2 py-1 text-[11px] font-bold text-rose-700">
            <TrendingDown className="h-3 w-3 shrink-0" />
            Down {formatMoney(priceDrop)} from{" "}
            {formatMoney(priceAtSave ?? 0)}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <p className="text-base font-black text-[#00252D] tabular-nums">
            {formatMoney(listing.price)}
          </p>

          {sold ? (
            <span className="inline-flex h-8 cursor-not-allowed items-center rounded-full bg-slate-200 px-3 text-xs font-bold text-slate-500 ring-1 ring-slate-300">
              SOLD OUT
            </span>
          ) : (
            <Link
              href={href}
              className={`inline-flex h-8 items-center gap-1 rounded-full bg-linear-to-r px-3 text-xs font-bold text-white hover:brightness-110 ${accent.bar}`}
            >
              View <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function WishlistView({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { data: session, isPending } = authClient.useSession();

  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userId = session?.user?.id ?? null;
  const loadKey = userId ? `user:${userId}` : "guest";
  const loading = isPending || loadedKey !== loadKey;

  // Load only the current user's wishlist.
  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadWishlist() {
      try {
        if (userId) {
          // Signed-in users load wishlist from their authenticated account.
          const { items } = await wishlistApi.list();

          if (!cancelled) {
            setEntries(
              items.map((item: WishlistItem) => ({
                listing: item.listing,
                priceAtSave: item.priceAtSave,
                priceDrop: item.priceDrop,
              })),
            );
          }

          return;
        }

        // Guests use browser-local wishlist storage.
        const ids = getGuestWishlist();

        const results = await Promise.allSettled(
          ids.map((id) => publicApi.listing(id)),
        );

        if (!cancelled) {
          const guestEntries = results
            .filter(
              (
                result,
              ): result is PromiseFulfilledResult<{ data: Listing }> =>
                result.status === "fulfilled",
            )
            .map((result) => ({
              listing: result.value.data,
            }));

          setEntries(guestEntries);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your wishlist.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoadedKey(loadKey);
        }
      }
    }

    void loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [isPending, userId, loadKey]);

  // Refresh the guest wishlist when another component changes it.
  useEffect(() => {
    if (isPending || userId) return;

    const onWishlistChange = () => {
      const ids = getGuestWishlist();

      void Promise.allSettled(
        ids.map((id) => publicApi.listing(id)),
      ).then((results) => {
        setEntries(
          results
            .filter(
              (
                result,
              ): result is PromiseFulfilledResult<{ data: Listing }> =>
                result.status === "fulfilled",
            )
            .map((result) => ({
              listing: result.value.data,
            })),
        );
      });
    };

    window.addEventListener("wishlist-change", onWishlistChange);

    return () =>
      window.removeEventListener("wishlist-change", onWishlistChange);
  }, [isPending, userId]);

  // Update sold listings immediately.
  useEffect(() => {
    const onSold = (event: Event) => {
      const listingId = (
        event as CustomEvent<{ listingId?: string }>
      ).detail?.listingId;

      if (!listingId) return;

      setEntries((prev) =>
        prev.map((entry) =>
          entry.listing._id === listingId
            ? {
                ...entry,
                listing: {
                  ...entry.listing,
                  status: "sold",
                },
              }
            : entry,
        ),
      );
    };

    window.addEventListener(LISTING_SOLD_EVENT, onSold);

    return () =>
      window.removeEventListener(LISTING_SOLD_EVENT, onSold);
  }, []);

  // Remove an item only from the current user's wishlist.
  async function handleRemove(listingId: string) {
    try {
      if (userId) {
        // Backend removes this listing only for the authenticated user.
        await wishlistApi.remove(listingId);
      } else {
        // Guest wishlist is stored locally.
        const ids = getGuestWishlist();

        localStorage.setItem(
          GUEST_WISHLIST_KEY,
          JSON.stringify(ids.filter((id) => id !== listingId)),
        );
      }

      setEntries((prev) =>
        prev.filter((entry) => entry.listing._id !== listingId),
      );

      window.dispatchEvent(new Event("wishlist-change"));

      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not remove saved listing.",
      );
    }
  }

  return (
    <div
      className={
        embedded
          ? ""
          : "relative min-h-[70vh] overflow-hidden bg-gradient-to-br from-[#F6FAFB] via-[#EAF9FC] to-[#FFF8E8] px-4 py-12 sm:px-6 lg:px-8"
      }
    >
      {!embedded && (
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#45C7DF]/20 blur-3xl" />
      )}

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#149BB5] uppercase">
              Saved for later
            </p>

            <h1
              className={`mt-3 font-black tracking-tight text-[#00252D] ${
                embedded
                  ? "text-3xl md:text-4xl"
                  : "text-4xl md:text-5xl"
              }`}
            >
              Your wishlist
              <span
                className={
                  embedded ? "text-[#45C7DF]" : "text-[#F59E0B]"
                }
              >
                .
              </span>
            </h1>

            <p className="mt-3 text-sm text-slate-500">
              {userId
                ? "Saved to your account. We'll notify you by email and in-app when a saved listing drops in price."
                : "Sign in to sync your wishlist across devices and get price-drop alerts."}
            </p>
          </div>

          <Link
            href="/listings"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#002F39] px-5 text-sm font-semibold text-white transition hover:bg-[#004653]"
          >
            Browse listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-white/70"
              />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="mt-10 grid place-items-center rounded-3xl border-2 border-dashed border-[#B9E8F0] bg-white/70 px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-[#E8F9FC] text-[#087F98]">
              <Heart className="size-8" />
            </span>

            <p className="mt-5 text-lg font-extrabold text-[#00252D]">
              Nothing saved yet
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Tap the heart on any listing to save it for later.
            </p>

            <Link
              href="/listings"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#002F39] to-[#087F98] px-5 text-sm font-bold text-white"
            >
              Explore the marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {entries.map((entry, index) => (
              <WishlistCard
                key={entry.listing._id}
                entry={entry}
                accent={accents[index % accents.length]}
                onRemove={(id) => void handleRemove(id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
