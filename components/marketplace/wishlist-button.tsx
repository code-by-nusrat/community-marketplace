
"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { wishlistApi } from "@/lib/dashboard-api";

const GUEST_STORAGE_KEY = "wishlist:guest";

function getStorageKey(userId?: string) {
  return userId ? `wishlist:user:${userId}` : GUEST_STORAGE_KEY;
}

function readWishlist(key: string): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");

    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeWishlist(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify([...new Set(ids)]));
    window.dispatchEvent(new Event("wishlist-change"));
  } catch {
    // Storage may be unavailable.
  }
}

export function WishlistSync() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    async function syncWishlist() {
      try {
        const guestIds = readWishlist(GUEST_STORAGE_KEY);
        const { items } = await wishlistApi.list();

        if (cancelled) return;

        const serverIds = items.map((item) => item.listingId);
        const missingIds = guestIds.filter(
          (id) => !serverIds.includes(id),
        );

        const results = await Promise.allSettled(
          missingIds.map((id) => wishlistApi.add(id)),
        );

        if (cancelled) return;

        const successfullyAdded = results.flatMap((result, index) =>
          result.status === "fulfilled" ? [missingIds[index]] : [],
        );

        const finalIds = [...serverIds, ...successfullyAdded];

        writeWishlist(getStorageKey(userId), finalIds);

        if (results.every((result) => result.status === "fulfilled")) {
          localStorage.removeItem(GUEST_STORAGE_KEY);
        }
      } catch (error) {
        console.error("Wishlist sync failed:", error);
      }
    }

    void syncWishlist();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return null;
}

type WishlistButtonProps = {
  listingId: string;
  className?: string;
};

export function WishlistButton({
  listingId,
  className = "",
}: WishlistButtonProps) {
  const { data: session, isPending } = authClient.useSession();

  const userId = session?.user?.id;
  const storageKey = getStorageKey(userId);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Load the correct wishlist whenever the account changes.
  useEffect(() => {
    let cancelled = false;

    async function loadWishlist() {
      try {
        await Promise.resolve();

        if (cancelled) return;

        setSaved(false);
        setLoading(true);

        if (isPending) return;

        if (userId) {
          const { items } = await wishlistApi.list();

          if (cancelled) return;

          const ids = items.map((item) => item.listingId);

          writeWishlist(storageKey, ids);
          setSaved(ids.includes(listingId));
        } else {
          const ids = readWishlist(GUEST_STORAGE_KEY);

          if (!cancelled) {
            setSaved(ids.includes(listingId));
          }
        }
      } catch (error) {
        console.error("Unable to load wishlist:", error);
      } finally {
        if (!cancelled && !isPending) {
          setLoading(false);
        }
      }
    }

    void loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [userId, listingId, isPending, storageKey]);

  // Keep the heart updated when another wishlist component changes it.
  useEffect(() => {
    function handleWishlistChange() {
      setSaved(readWishlist(storageKey).includes(listingId));
    }

    window.addEventListener("wishlist-change", handleWishlistChange);

    return () => {
      window.removeEventListener(
        "wishlist-change",
        handleWishlistChange,
      );
    };
  }, [storageKey, listingId]);

  async function toggleWishlist(
    event: React.MouseEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();
    event.stopPropagation();

    if (loading || updating) return;

    const previousSaved = saved;
    const nextSaved = !previousSaved;

    const previousIds = readWishlist(storageKey);

    const nextIds = nextSaved
      ? [...previousIds, listingId]
      : previousIds.filter((id) => id !== listingId);

    // Update the heart immediately.
    setSaved(nextSaved);
    writeWishlist(storageKey, nextIds);

    if (!userId) return;

    setUpdating(true);

    try {
      if (nextSaved) {
        await wishlistApi.add(listingId);
      } else {
        await wishlistApi.remove(listingId);
      }
    } catch (error) {
      // Restore the previous state if the server request fails.
      setSaved(previousSaved);
      writeWishlist(storageKey, previousIds);

      console.error("Wishlist update failed:", error);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleWishlist}
      disabled={loading || updating || isPending}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      title={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={className}
    >
      <Heart
        className={`transition-all duration-200 ${
          saved
            ? "fill-red-500 text-red-500"
            : "fill-transparent text-current"
        }`}
      />
    </button>
  );
}
