
"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  MapPin,
  Package,
  ShoppingBag,
  Star,
  Store,
  Truck,
  UserRound,
} from "lucide-react";

import {
  StatusBadge,
  orderStatusTone,
  paymentStatusTone,
} from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePurchasePermission } from "@/components/marketplace/listing-availability";
import { authClient } from "@/lib/auth-client";
import {
  dashboardApi,
  formatDate,
  formatMoney,
  paymentsApi,
  type Order,
} from "@/lib/dashboard-api";
import { downloadPdfInvoice } from "@/lib/receipt";
import { toast } from "@/lib/toast";

const steps = [
  { label: "Placed", icon: ShoppingBag },
  { label: "Paid", icon: CreditCard },
  { label: "Shipped", icon: Truck },
  { label: "Delivered", icon: CheckCircle2 },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

export default function OrderDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const reduceMotion = useReducedMotion();

  const { data: session, isPending } = authClient.useSession();
  const permission = usePurchasePermission();

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?next=/dashboard/user/orders/${id}`);
    }
  }, [id, isPending, session, router]);

  useEffect(() => {
    if (!session?.user || !id) return;

    let cancelled = false;

    dashboardApi
      .order(id)
      .then((data) => {
        if (!cancelled) {
          setOrder(data.order);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load this order."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, session?.user]);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const payment = searchParams.get("payment");

    if (!session?.user || !id) return;

    if (payment === "demo") {
      setMessage("Demo payment completed. Your order is confirmed.");
      toast.success("Demo payment completed.");
      router.replace(`/dashboard/user/orders/${id}`);
      return;
    }

    if (!sessionId) return;

    let cancelled = false;
    setBusy(true);

    paymentsApi
      .verify(sessionId)
      .then((data) => {
        if (cancelled) return;

        setOrder(data.order);
        setMessage(data.message || "Payment verified successfully.");
        toast.success("Payment verified.");
        router.replace(`/dashboard/user/orders/${id}`);
      })
      .catch((err) => {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : "Could not verify payment.";

          setError(msg);
          toast.error(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, router, searchParams, session?.user]);

  async function runAction(
    action: () => Promise<{ order: Order; message?: string }>
  ) {
    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const data = await action();

      setOrder(data.order);
      setMessage(data.message ?? "Order updated successfully.");
      toast.success(data.message ?? "Order updated.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not update this order.";

      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handlePay() {
    if (!permission.canPurchase) {
      toast.error(permission.reason ?? "You are not allowed to pay for orders.");
      return;
    }
    if (!order) return;

    setBusy(true);
    setError(null);

    try {
      const result = await paymentsApi.checkout(order._id);

      if (result.mode === "stripe" && result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }

      setOrder(result.order);
      setMessage(result.message || "Payment completed.");
      toast.success(result.message || "Payment completed.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not start payment.";

      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleReceipt() {
    if (!order) return;

    setBusy(true);
    setError(null);

    try {
      const filename = await downloadPdfInvoice(order._id);

      setMessage(`Downloaded ${filename}`);
      toast.success("PDF invoice downloaded.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not download the PDF invoice.";

      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-[#D8EEF1] bg-white px-6 py-4 shadow-sm">
          <span className="size-5 animate-spin rounded-full border-2 border-[#C9EBEF] border-t-[#24B5CC]" />
          <p className="text-sm font-semibold text-[#58747C]">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  const closed =
    order?.status === "cancelled" || order?.status === "refunded";

  const step =
    order?.status === "delivered"
      ? 3
      : order?.status === "shipped"
        ? 2
        : order?.paymentStatus === "paid"
          ? 1
          : 0;

  return (
    <motion.div
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.09 },
        },
      }}
      className="mx-auto max-w-7xl space-y-6"
    >
      {/* HERO SECTION */}
      <motion.section
        variants={fadeUp}
        className="relative isolate overflow-hidden rounded-[2rem] border border-[#D8EEF1] bg-gradient-to-br from-[#E2F8FB] via-[#F4F9FF] to-[#FFF2E8] p-6 text-[#062D35] shadow-sm md:p-9"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-[#48CAE4]/30 blur-[80px]"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[#F4B6D2]/30 blur-[80px]"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute right-1/3 top-10 size-48 rounded-full bg-[#FFD66B]/25 blur-[70px]"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white bg-white/80 px-4 py-2 text-[10px] font-black tracking-[0.2em] text-[#168FA3] shadow-sm">
              <ShoppingBag className="size-3.5 text-[#F5A623]" />
              ORDER DETAILS
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight text-[#062D35] md:text-5xl">
              Order{" "}
              <span className="bg-gradient-to-r from-[#159BB5] via-[#8B5CF6] to-[#E879A9] bg-clip-text text-transparent">
                #{id.slice(-8).toUpperCase()}
              </span>
              <span className="text-[#48CAE4]">.</span>
            </h1>

            <p className="mt-2 text-sm text-[#58747C]">
              From placement to delivery. Your purchase, all in one place.
            </p>
          </div>

          <Link
            href="/dashboard/user/orders"
            className="group inline-flex h-11 items-center rounded-full bg-gradient-to-r from-[#159BB5] to-[#48CAE4] px-5 text-sm font-bold text-white shadow-lg shadow-[#48CAE4]/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <ArrowLeft className="mr-2 size-4 transition-transform group-hover:-translate-x-1" />
            Back to orders
          </Link>
        </div>

        {/* ORDER PROGRESS */}
        {order && !closed && (
          <ol
            aria-label="Order progress"
            className="relative mt-9 grid grid-cols-4"
          >
            {steps.map(({ label, icon: Icon }, i) => (
              <li
                key={label}
                aria-current={i === step ? "step" : undefined}
                className="relative flex flex-col items-center gap-3"
              >
                {i > 0 && (
                  <span
                    aria-hidden
                    className={`absolute left-0 right-1/2 top-5 h-1 rounded-full ${
                      i <= step
                        ? "bg-gradient-to-r from-[#24B5CC] to-[#8B5CF6]"
                        : "bg-[#DCEBED]"
                    }`}
                  />
                )}

                <span
                  className={`relative z-10 grid size-11 place-items-center rounded-2xl transition-all duration-500 md:size-12 ${
                    i <= step
                      ? "bg-gradient-to-br from-[#48CAE4] to-[#A5E9F2] text-[#06313A] shadow-lg shadow-[#48CAE4]/25"
                      : "border border-[#DCEBED] bg-white text-[#A4B9BE]"
                  } ${i === step ? "scale-110 ring-4 ring-[#48CAE4]/20" : ""}`}
                >
                  <Icon className="size-5" />
                </span>

                <span
                  className={`text-xs font-bold ${
                    i <= step ? "text-[#087F98]" : "text-[#9BAEB3]"
                  }`}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>
        )}
      </motion.section>

      {/* ALERTS */}
      {error && (
        <motion.div
          variants={fadeUp}
          role="alert"
          className="rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 to-rose-50 px-5 py-4 text-sm font-medium text-red-700 shadow-sm"
        >
          {error}
        </motion.div>
      )}

      {message && (
        <motion.div
          variants={fadeUp}
          role="status"
          className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-4 text-sm font-medium text-emerald-800 shadow-sm"
        >
          {message}
        </motion.div>
      )}

      {/* LOADING ORDER */}
      {!order ? (
        <motion.div variants={fadeUp}>
          <Card className="overflow-hidden rounded-[1.75rem] border-[#D8EEF1] bg-white shadow-sm">
            <CardContent className="px-6 py-16 text-center">
              <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-[#E5F8FA] to-[#F0EDFF] text-[#24B5CC]">
                <Package className="size-8" />
              </div>

              <p className="mt-4 text-base font-bold text-[#062D35]">
                {error
                  ? "We could not open this order."
                  : "Loading your order..."}
              </p>

              <p className="mt-1 text-xs text-[#78939A]">
                Only orders placed with your account can be viewed here.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            {/* LISTING CARD */}
            <motion.div
              variants={fadeUp}
              whileHover={reduceMotion ? undefined : { y: -4 }}
            >
              <Card className="group overflow-hidden rounded-[1.75rem] border border-[#D8EEF1] border-t-4 border-t-[#48CAE4] bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-[#24B5CC]/10">
                <CardContent className="p-5 md:p-6">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black tracking-[0.2em] text-[#159BB5]">
                        YOUR PURCHASE
                      </p>
                      <h2 className="mt-1 text-lg font-extrabold text-[#062D35]">
                        Listing
                      </h2>
                    </div>

                    <StatusBadge
                      value={order.status}
                      tone={orderStatusTone(order.status)}
                    />
                  </div>

                  <div className="flex gap-4">
                    <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#D8EEF1] bg-gradient-to-br from-[#E5F8FA] to-[#EDE9FE] text-[#159BB5]">
                      {order.listingImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={order.listingImage}
                          alt={order.listingTitle}
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <ShoppingBag className="size-8" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-base font-extrabold text-[#062D35]">
                        {order.listingTitle}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-[#58747C]">
                        <UserRound className="size-4 text-[#159BB5]" />
                        Sold by {order.sellerName ?? "a Bechedaw seller"}
                      </p>

                      <p className="mt-2 text-[11px] text-slate-400">
                        Listing ID:{" "}
                        <span className="font-mono">
                          {order.listingId}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#C9EBEF] bg-gradient-to-r from-[#E5F8FA] via-[#F0FDFB] to-[#F0EDFF] px-4 py-4">
                    <span className="text-sm font-semibold text-[#58747C]">
                      Order amount
                    </span>

                    <span className="text-xl font-black tracking-tight text-[#062D35]">
                      {formatMoney(order.amount)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* TIMELINE CARD */}
            <motion.div
              variants={fadeUp}
              whileHover={reduceMotion ? undefined : { y: -4 }}
            >
              <Card className="overflow-hidden rounded-[1.75rem] border border-[#D8EEF1] border-t-4 border-t-[#A78BFA] bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-violet-500/10">
                <CardContent className="p-5 md:p-6">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-[#F0EDFF] text-[#8B5CF6]">
                      <Package className="size-5" />
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-[#062D35]">
                        Order timeline
                      </h2>
                      <p className="text-xs text-[#78939A]">
                        Follow the progress of your purchase.
                      </p>
                    </div>
                  </div>

                  <ol className="mt-7 space-y-0">
                    {(order.timeline?.length
                      ? [...order.timeline].sort(
                          (a, b) =>
                            new Date(b.at).getTime() -
                            new Date(a.at).getTime()
                        )
                      : []
                    ).map((entry, index) => (
                      <li
                        key={`${entry.status}-${entry.at}-${index}`}
                        className="relative flex gap-4 pb-7 last:pb-0"
                      >
                        {index !== (order.timeline?.length ?? 0) - 1 && (
                          <span className="absolute left-[7px] top-4 h-full w-px bg-gradient-to-b from-[#48CAE4] to-[#DCCBFF]" />
                        )}

                        <span className="relative z-10 mt-1 size-4 shrink-0 rounded-full border-4 border-[#B9E8F0] bg-[#24B5CC] shadow-[0_0_0_4px_#E5F8FA]" />

                        <div className="min-w-0">
                          <p className="text-sm font-bold capitalize text-[#062D35]">
                            {entry.status.replace(/_/g, " ")}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-[#58747C]">
                            {entry.note}
                          </p>

                          <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                            {formatDate(entry.at)}
                          </p>
                        </div>
                      </li>
                    ))}

                    {!order.timeline?.length && (
                      <li className="rounded-xl bg-[#F5FAFC] p-4 text-sm text-slate-500">
                        No timeline events recorded yet.
                      </li>
                    )}
                  </ol>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            {/* SUMMARY CARD */}
            <motion.div
              variants={fadeUp}
              whileHover={reduceMotion ? undefined : { y: -4 }}
            >
              <Card className="overflow-hidden rounded-[1.75rem] border border-[#D8EEF1] border-t-4 border-t-[#45C9A5] bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-emerald-500/10">
                <CardContent className="space-y-5 p-5 md:p-6">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-[#E5FAF2] text-[#159D76]">
                      <CheckCircle2 className="size-5" />
                    </div>

                    <h2 className="text-lg font-extrabold text-[#062D35]">
                      Summary
                    </h2>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#78939A]">
                      Payment
                    </span>
                    <StatusBadge
                      value={order.paymentStatus}
                      tone={paymentStatusTone(order.paymentStatus)}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#78939A]">
                      Order status
                    </span>
                    <StatusBadge
                      value={order.status}
                      tone={orderStatusTone(order.status)}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#78939A]">
                      Placed on
                    </span>
                    <span className="text-sm font-semibold text-[#24434C]">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#78939A]">
                      Last updated
                    </span>
                    <span className="text-sm font-semibold text-[#24434C]">
                      {formatDate(order.updatedAt)}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-dashed border-[#A8DCE7] bg-gradient-to-br from-[#F0FBFD] to-[#F5F3FF] p-4">
                    <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#58747C]">
                      <MapPin className="size-4 text-[#159BB5]" />
                      Shipping address
                    </p>

                    <p className="mt-3 text-sm font-medium leading-6 text-[#24434C]">
                      {order.shippingAddress}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* ACTIONS CARD */}
            <motion.div
              variants={fadeUp}
              whileHover={reduceMotion ? undefined : { y: -4 }}
            >
              <Card className="overflow-hidden rounded-[1.75rem] border border-[#D8EEF1] border-t-4 border-t-[#FFD166] bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-amber-500/10">
                <CardContent className="p-5 md:p-6">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-[#FFF5D9] text-[#D99A13]">
                      <Star className="size-5" />
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-[#062D35]">
                        Actions
                      </h2>
                      <p className="text-xs text-[#78939A]">
                        Available actions depend on the order status.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3">
                    {permission.canPurchase &&
                      order.paymentStatus === "unpaid" &&
                      order.status === "pending" && (
                        <Button
                          onClick={() => void handlePay()}
                          disabled={busy}
                          className="h-12 rounded-xl bg-gradient-to-r from-[#159BB5] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#48CAE4]/30"
                        >
                          <CreditCard className="mr-2 size-4" />
                          {busy ? "Processing..." : "Pay securely"}
                        </Button>
                      )}

                    {order.status === "shipped" && (
                      <Button
                        onClick={() =>
                          void runAction(() =>
                            dashboardApi.markDelivered(order._id)
                          )
                        }
                        disabled={busy}
                        className="h-12 rounded-xl bg-gradient-to-r from-[#0B5965] to-[#168FA3] font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <CheckCircle2 className="mr-2 size-4" />
                        Mark as Delivered
                      </Button>
                    )}

                    {order.status === "delivered" && (
                      <Link
                        href={`/dashboard/user/reviews?orderId=${order._id}`}
                        className="inline-flex h-12 items-center justify-center rounded-xl border border-[#C9EBEF] bg-gradient-to-r from-[#E5F8FA] to-[#F0EDFF] px-4 text-sm font-bold text-[#168FA3] transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md hover:shadow-violet-500/10"
                      >
                        <Star className="mr-2 size-4" />
                        Leave a Review
                      </Link>
                    )}

                    {order.paymentStatus === "paid" && (
                      <Button
                        variant="outline"
                        onClick={() => void handleReceipt()}
                        disabled={busy}
                        className="h-12 rounded-xl border-[#C9EBEF] bg-[#F0FBFD] font-bold text-[#168FA3] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E0F5F9]"
                      >
                        <Download className="mr-2 size-4" />
                        Download PDF invoice
                      </Button>
                    )}

                    {order.status === "confirmed" && (
                      <p className="rounded-xl border border-[#B9E8F0] bg-[#EAF8FA] p-4 text-xs leading-5 text-[#52747B]">
                        Payment confirmed. The seller will ship your item soon.
                      </p>
                    )}

                    {order.status === "cancelled" && (
                      <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-5 text-red-700">
                        This order was cancelled.
                      </p>
                    )}

                    {order.status === "refunded" && (
                      <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                        This order was refunded.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SUPPORT CARD */}
            <motion.div variants={fadeUp}>
              <div className="group relative overflow-hidden rounded-[1.5rem] border border-[#C9EBEF] bg-gradient-to-br from-[#E5F8FA] via-[#F0FBFD] to-[#F1EDFF] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#48CAE4]/10">
                <div
                  aria-hidden
                  className="absolute -right-8 -top-10 size-28 rounded-full bg-violet-300/20 blur-2xl transition-transform duration-500 group-hover:scale-150"
                />

                <div className="relative flex gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-[#159BB5] shadow-sm">
                    <Store className="size-5" />
                  </div>

                  <p className="text-xs font-medium leading-6 text-[#58747C]">
                    Need help with this order? Contact support or the seller
                    through Bechedaw.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
