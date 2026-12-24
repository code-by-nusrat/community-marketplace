"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export const LISTING_SOLD_EVENT = "bechedaw:listing-sold";
export const SOLD_OUT_MESSAGE =
  "This product has already been sold and is no longer available.";

export type PurchasePermission = {
  ready: boolean;
  signedIn: boolean;
  userId: string | null;
  canPurchase: boolean;
  isAdmin: boolean;
  isSeller: boolean;
  isBlockedSeller: boolean;
  reason: string | null;
};

/** Mirrors the backend requireBuyer rule so UI matches server authorization. */
export function usePurchasePermission(): PurchasePermission {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as
    | { role?: string | null; sellerStatus?: string | null }
    | undefined;
  const role = user?.role ?? "user";
  const sellerStatus = user?.sellerStatus ?? "none";

  const isAdmin = role === "admin";
  const isBlockedSeller = role === "seller" && sellerStatus !== "approved";
  const canPurchase = !!session?.user && !isAdmin && !isBlockedSeller;

  const reason = isAdmin
    ? "Administrators cannot purchase products."
    : isBlockedSeller
      ? "Only approved sellers can purchase products."
      : null;

  return {
    ready: !isPending,
    signedIn: !!session?.user,
    userId: (user as { id?: string } | undefined)?.id ?? null,
    canPurchase,
    isAdmin,
    isSeller: role === "seller",
    isBlockedSeller,
    reason,
  };
}

export function isSoldOut(status?: string | null) {
  return status === "sold";
}

export function SoldOutBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-rose-600 px-3 py-1 text-[11px] font-black tracking-wider text-white uppercase shadow-lg ring-1 ring-rose-200",
        className,
      )}
    >
      SOLD OUT
    </span>
  );
}

export function AvailabilityChip({
  status,
  className,
}: {
  status?: string | null;
  className?: string;
}) {
  if (isSoldOut(status)) return <SoldOutBadge className={className} />;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-emerald-100/95 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200",
        className,
      )}
    >
      Available
    </span>
  );
}

/** Buy Now action for listing cards; hidden for admins, unapproved sellers and owners. */
export function CardPurchaseAction({
  listingId,
  sellerId,
  status,
}: {
  listingId: string;
  sellerId?: string;
  status?: string | null;
}) {
  const permission = usePurchasePermission();
  const soldEvent = useListingSoldState(listingId);
  const sold = isSoldOut(status) || soldEvent;

  if (sold) {
    return (
      <span className="inline-flex h-9 shrink-0 cursor-not-allowed items-center rounded-full bg-slate-200 px-4 text-sm font-bold text-slate-500 ring-1 ring-slate-300">
        SOLD OUT
      </span>
    );
  }

  if (
    !permission.canPurchase ||
    (permission.userId && permission.userId === sellerId)
  ) {
    return null;
  }

  return (
    <Link
      href={`/listings/${listingId}#purchase`}
      className="inline-flex h-9 shrink-0 items-center rounded-full bg-linear-to-r from-[#BF825C] to-[#AD6279] px-4 text-sm font-bold text-white shadow-md transition hover:brightness-110"
    >
      Buy now
    </Link>
  );
}

/** Broadcast a successful purchase so mounted cards/details update immediately. */
export function notifyListingSold(listingId: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(LISTING_SOLD_EVENT, { detail: { listingId } }),
  );
  try {
    const channel = new BroadcastChannel(LISTING_SOLD_EVENT);
    channel.postMessage({ listingId });
    channel.close();
  } catch {
    // BroadcastChannel is optional; same-tab event still fires.
  }
}

/** React to sold notifications from this tab or other tabs showing the same listing. */
export function useListingSoldState(listingId: string) {
  const [sold, setSold] = useState(false);

  useEffect(() => {
    if (!listingId || typeof window === "undefined") return;

    const matches = (id?: string) => !id || id === listingId;
    const onSold = (event: Event) => {
      const detail = (event as CustomEvent<{ listingId?: string }>).detail;
      if (matches(detail?.listingId)) setSold(true);
    };

    window.addEventListener(LISTING_SOLD_EVENT, onSold);
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(LISTING_SOLD_EVENT);
      channel.onmessage = (event: MessageEvent<{ listingId?: string }>) => {
        if (matches(event.data?.listingId)) setSold(true);
      };
    } catch {
      // Ignore if BroadcastChannel is unavailable.
    }

    return () => {
      window.removeEventListener(LISTING_SOLD_EVENT, onSold);
      channel?.close();
    };
  }, [listingId]);

  return sold;
}
