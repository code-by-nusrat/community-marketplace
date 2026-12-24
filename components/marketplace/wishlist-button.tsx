"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { wishlistApi } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const STORAGE_KEY = "wishlist";

function readWishlist(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeWishlist(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event("wishlist-change"));
}

/** Mount once in the root layout to migrate and sync the signed-in user's wishlist. */
export function WishlistSync() {
  useWishlistSync();
  return null;
}

/** Migrates a guest's browser wishlist into MongoDB on first authenticated load. */
export function useWishlistSync() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      try {
        const { items } = await wishlistApi.list();
        if (cancelled) return;
        const serverIds = items.map((item) => item.listingId);
        const localIds = readWishlist();
        const missing = localIds.filter((id) => !serverIds.includes(id));
        if (missing.length > 0) {
          const results = await Promise.allSettled(missing.map((id) => wishlistApi.add(id)));
          if (cancelled) return;
          const added = results.flatMap((result, index) =>
            result.status === "fulfilled" ? [missing[index]] : [],
          );
          writeWishlist([...serverIds, ...added]);
        } else {
          writeWishlist(serverIds);
        }
      } catch {
        /* keep local wishlist when offline */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);
}

export function WishlistButton({
  listingId,
  className = "",
}: {
  listingId: string;
  className?: string;
}) {
  const { data: session } = authClient.useSession();
  const [pop, setPop] = useState(false);

  const saved = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("storage", onStoreChange);
      window.addEventListener("wishlist-change", onStoreChange);
      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener("wishlist-change", onStoreChange);
      };
    },
    () => readWishlist().includes(listingId),
    () => false,
  );

  async function toggle(e: React.MouseEvent) {
    // Keeps it from triggering a parent <Link> when used inside a card
    e.preventDefault();
    e.stopPropagation();

    const list = readWishlist();
    const nowSaved = !list.includes(listingId);
    writeWishlist(nowSaved ? [...list, listingId] : list.filter((id) => id !== listingId));
    setPop(true);
    setTimeout(() => setPop(false), 300);
    toast.success(nowSaved ? "Added to wishlist" : "Removed from wishlist");

    if (session?.user) {
      try {
        if (nowSaved) await wishlistApi.add(listingId);
        else await wishlistApi.remove(listingId);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not sync your wishlist.");
      }
    }
  }

  return (
    <button
      type="button"
      onClick={(e) => void toggle(e)}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-lg ring-1 ring-black/5 backdrop-blur transition hover:scale-110 hover:bg-white ${
        pop ? "scale-125" : ""
      } ${className}`}
    >
      <Heart
        className={`h-5 w-5 transition ${
          saved ? "fill-rose-500 text-rose-500" : "text-slate-500"
        }`}
      />
    </button>
  );
}
