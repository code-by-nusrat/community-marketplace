"use client";

import BuyerOrdersPage from "@/app/dashboard/user/orders/page";

/** Sellers are also buyers; reuse the complete My Orders experience. */
export default function SellerPurchasesPage() {
  return <BuyerOrdersPage />;
}
