"use client";

import UserOrdersPage from "@/app/dashboard/user/orders/page";

/** Sellers are also users; reuse the complete My Orders experience. */
export default function SellerPurchasesPage() {
  return <UserOrdersPage />;
}
