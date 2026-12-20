"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export function useSellerAccess(nextPath: string) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const isApprovedSeller = user?.role === "seller" && user?.sellerStatus === "approved";
  const isPendingSeller = user?.role === "seller" && user?.sellerStatus !== "approved";

  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
    }
  }, [isPending, user, nextPath, router]);

  return { user, isPending, isApprovedSeller, isPendingSeller };
}
