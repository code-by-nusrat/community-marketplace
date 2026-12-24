
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import {
  notifyListingSold,
  usePurchasePermission,
} from "@/components/marketplace/listing-availability";
import { paymentsApi } from "@/lib/dashboard-api";

function PaymentResult() {
  const params = useSearchParams();
  const router = useRouter();

  const sessionId = params.get("session_id");
  const cancelled = params.get("payment") === "cancelled";

  const permission = usePurchasePermission();

  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const started = useRef(false);

  useEffect(() => {
    if (
      !permission.ready ||
      !permission.canPurchase ||
      cancelled ||
      !sessionId ||
      started.current
    ) {
      return;
    }

    started.current = true;

    paymentsApi
      .verify(sessionId)
      .then((result) => {
        const isConfirmed =
          result.order?.paymentStatus === "paid" &&
          result.order?.status === "confirmed";

        if (!isConfirmed) {
          setError(
            "Your payment has not been confirmed yet. Please check your order history again shortly."
          );
          return;
        }

        setPaid(true);

        if (result.order?.listingId) {
          notifyListingSold(result.order.listingId);
        }

        router.refresh();
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Could not verify your payment."
        );
      });
  }, [
    permission.ready,
    permission.canPurchase,
    cancelled,
    sessionId,
    router,
  ]);

  const unauthorized = permission.ready && !permission.canPurchase;

  const purchasesHref = permission.isAdmin
    ? "/dashboard/admin"
    : permission.isBlockedSeller
      ? "/dashboard"
      : permission.isSeller
        ? "/dashboard/seller/purchases"
        : "/dashboard/user/orders";

  const problem = unauthorized
    ? permission.reason ?? "You are not authorized to complete this checkout."
    : cancelled
      ? "Payment was cancelled. You have not been charged."
      : !sessionId
        ? "The payment session is missing from this link."
        : error;

  const title = paid
    ? "Payment successful"
    : unauthorized
      ? "Unauthorized checkout"
      : cancelled
        ? "Payment cancelled"
        : problem
          ? "We couldn't confirm your payment"
          : "Confirming your payment...";

  const Icon = paid
    ? CheckCircle2
    : problem
      ? XCircle
      : Clock3;

  return (
    <main className="grid min-h-screen place-items-center bg-[#F7FBFC] p-4">
      <div
        role="status"
        className="w-full max-w-md rounded-3xl border border-[#E0E9EC] bg-white p-8 text-center shadow-sm"
      >
        <Icon
          className={`mx-auto h-14 w-14 ${
            paid
              ? "text-emerald-500"
              : problem
                ? "text-red-500"
                : "text-[#149BB5]"
          }`}
        />

        <h1 className="mt-4 text-2xl font-extrabold text-[#00252D]">
          {title}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {paid
            ? "Your payment has been verified and your order is confirmed."
            : problem ?? "Please wait while we verify your payment."}
        </p>

        <Link
          href={unauthorized ? "/dashboard" : purchasesHref}
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#002F39] px-6 text-sm font-semibold text-white transition hover:bg-[#004653]"
        >
          {unauthorized ? "Go to dashboard" : "Go to my purchases"}
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-center text-sm text-slate-500">
          Loading...
        </p>
      }
    >
      <PaymentResult />
    </Suspense>
  );
}
