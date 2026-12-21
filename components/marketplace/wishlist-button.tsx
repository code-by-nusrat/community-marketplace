"use client";

import { useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

import { toast } from "@/lib/toast";

const STORAGE_KEY = "wishlist";

function readWishlist(): string[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function WishlistButton({
  listingId,
  className = "",
}: {
  listingId: string;
  className?: string;
}) {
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
  const [pop, setPop] = useState(false);

  function toggle(e: React.MouseEvent) {
    // Keeps it from triggering a parent <Link> when used inside a card
    e.preventDefault();
    e.stopPropagation();

    const list = readWishlist();
    const next = list.includes(listingId)
      ? list.filter((id) => id !== listingId)
      : [...list, listingId];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }

    const nowSaved = next.includes(listingId);
    window.dispatchEvent(new Event("wishlist-change"));
    setPop(true);
    setTimeout(() => setPop(false), 300);
    toast.success(nowSaved ? "Added to wishlist" : "Removed from wishlist");
  }

  return (
    <button
      type="button"
      onClick={toggle}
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