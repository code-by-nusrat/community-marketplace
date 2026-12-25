"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Loader2,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { usePurchasePermission } from "@/components/marketplace/listing-availability";
import {
  StatusBadge,
  orderStatusTone,
  paymentStatusTone,
} from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const JOURNEY = ["Paid", "Shipped", "Delivered"];

/* A number that counts up when it first appears. */
function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.2,
      ease: "easeOut",
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <>{format(shown)}</>;
}

function Thumb({ order }: { order: Order }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl rounded-tr-none bg-linear-to-br from-[#CAF0F8] to-violet-100 text-[#087F98] ring-2 ring-white">
      {order.listingImage && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={order.listingImage} alt="" onError={() => setBroken(true)} className="size-full object-cover" />
      ) : (
        <Package className="size-5" aria-hidden />
      )}
    </span>
  );
}

/* Three little bars: paid, shipped, delivered. */
function Journey({ status }: { status: Order["status"] }) {
  const reduce = useReducedMotion();
  if (status === "cancelled" || status === "refunded") return null;
  const step = status === "delivered" ? 2 : status === "shipped" ? 1 : 0;

  return (
    <div className="mt-2 w-32" role="img" aria-label={`Progress: ${JOURNEY[step]}`}>
      <div className="flex gap-1">
        {JOURNEY.map((label, i) => (
          <span key={label} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            {i <= step ? (
              <motion.span
                className="block h-full origin-left rounded-full bg-linear-to-r from-[#48CAE4] to-emerald-400"
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.3 + i * 0.25, duration: 0.4 }}
              />
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { data: session, isPending } = authClient.useSession();
  const permission = usePurchasePermission();
const payingOrdersRef = useRef(new Set<string>());
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [listingId, setListingId] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Authentication redirect
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?next=/dashboard/user/orders");
    }
  }, [isPending, session, router]);

  // Fetch purchase history
  useEffect(() => {
    if (isPending || !session?.user) return;

    let cancelled = false;

    async function fetchOrders() {
      setLoadingOrders(true);
      setError(null);
      setLoadFailed(false);

      try {
        const data = await dashboardApi.orders();

        if (!cancelled) {
          setOrders(data.orders ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadFailed(true);
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your purchase history.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingOrders(false);
        }
      }
    }

    void fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [session?.user, isPending]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!permission.canPurchase) {
      toast.error(permission.reason ?? "You are not allowed to create orders.");
      return;
    }

    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      const data = await dashboardApi.createOrder({
        listingId: listingId.trim(),
        shippingAddress: shippingAddress.trim(),
      });

      setOrders((prev) => [data.order, ...prev]);

      setMessage(
        "Order placed. Complete the payment to add it to your purchase history.",
      );

      setDialogOpen(false);
      setListingId("");
      setShippingAddress("");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not place the order.";

      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePay(order: Order) {
  if (!permission.canPurchase) {
    toast.error(permission.reason ?? "You are not allowed to pay for orders.");
    return;
  }
  // Prevent duplicate checkout requests, including rapid clicks.
  if (payingOrdersRef.current.has(order._id)) {
    return;
  }

  payingOrdersRef.current.add(order._id);
  setBusyId(order._id);
  setError(null);

  try {
    const result = await paymentsApi.checkout(order._id);

    if (result.mode === "stripe" && result.checkoutUrl) {
      window.location.assign(result.checkoutUrl);
      return;
    }

    setOrders((prev) =>
      prev.map((item) =>
        item._id === order._id ? result.order : item,
      ),
    );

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
    payingOrdersRef.current.delete(order._id);
    setBusyId(null);
  }
}

  async function handleDeliver(order: Order) {
    setBusyId(order._id);
    setError(null);

    try {
      const data = await dashboardApi.markDelivered(order._id);

      setOrders((prev) =>
        prev.map((item) =>
          item._id === order._id ? data.order : item,
        ),
      );

      setMessage(
        "Order marked as delivered. You can now leave a review.",
      );
      toast.success("Order marked as delivered.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not update the order.";

      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  }

  async function handleReceipt(order: Order) {
    setBusyId(order._id);
    setError(null);

    try {
      await downloadPdfInvoice(order._id);

      setMessage("PDF invoice downloaded.");
      toast.success("PDF invoice downloaded.");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not download the PDF invoice.";

      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  }

  // Authentication loading
  if (isPending || !session?.user) {
    return (
      <div className="grid min-h-[350px] place-items-center">
        <div className="text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-cyan-50">
            <Loader2 className="size-6 animate-spin text-cyan-600" />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-600">
            Checking your account...
          </p>
        </div>
      </div>
    );
  }

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid",
  );

  const unpaidOrders = orders.filter(
    (order) =>
      order.paymentStatus === "unpaid" &&
      order.status === "pending",
  );

  const totalSpent = paidOrders.reduce(
    (sum, order) => sum + order.amount,
    0,
  );

  const stats: {
    label: string;
    value: number;
    format: (n: number) => string;
    icon: LucideIcon;
    tone: string;
    iconTone: string;
  }[] = [
    { label: "Purchases", value: paidOrders.length, format: String, icon: ShoppingBag, tone: "from-[#DDF6FB] to-white border-[#B9E8F0]", iconTone: "bg-[#0096C7]" },
    { label: "Total spent", value: totalSpent, format: formatMoney, icon: Wallet, tone: "from-amber-100 to-white border-amber-200", iconTone: "bg-amber-500" },
    { label: "On the way", value: paidOrders.filter((order) => order.status === "shipped").length, format: String, icon: Truck, tone: "from-violet-100 to-white border-violet-200", iconTone: "bg-violet-500" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#E0F7FC] via-white to-[#FFF1DC] p-6 ring-1 ring-[#DCEEF2] md:p-8">
        {[
          "-top-20 -right-10 size-64 bg-[#48CAE4]/30",
          "-bottom-24 left-1/4 size-60 bg-pink-300/30",
          "top-6 left-1/2 size-40 bg-amber-300/30",
        ].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
              <Sparkles className="size-3.5 text-amber-500" aria-hidden /> MY ORDERS
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Purchase{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">history</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm text-slate-600">
              Everything you have paid for, all in one place. After an order is delivered, you can leave a review from here.
            </p>
          </motion.div>

          {permission.canPurchase && (
            <motion.div whileHover={reduce ? undefined : { scale: 1.06, rotate: -2 }} whileTap={reduce ? undefined : { scale: 0.96 }}>
              <Button
                onClick={() => setDialogOpen(true)}
                className="h-12 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white shadow-lg shadow-[#48CAE4]/40 hover:brightness-110"
              >
                <Plus className="mr-2 size-4" />
                New order
              </Button>
            </motion.div>
          )}
        </div>

        {/* Statistics */}
        <dl className="relative mt-7 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, format, icon: Icon, tone, iconTone }, i) => (
            <motion.div
              key={label}
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={reduce ? undefined : { y: -6 }}
              transition={{ type: "spring", stiffness: 220, damping: 16, delay: reduce ? 0 : i * 0.1 }}
              className={`relative overflow-hidden rounded-3xl border bg-linear-to-br p-5 shadow-sm ${tone}`}
            >
              <Icon aria-hidden className="absolute -right-4 -bottom-5 size-24 -rotate-12 text-[#00252D]/5" />
              <span className={`grid size-11 place-items-center rounded-2xl rounded-tr-none text-white shadow ${iconTone}`}>
                <Icon className="size-5" aria-hidden />
              </span>
              <dt className="mt-3 text-xs font-bold tracking-wider text-slate-500 uppercase">{label}</dt>
              <dd className="mt-1 flex min-h-9 items-center text-3xl font-black text-[#00252D] tabular-nums">
                {loadingOrders ? (
                  <span className="inline-block h-7 w-20 animate-pulse rounded-lg bg-slate-200" />
                ) : (
                  <CountUp value={value} format={format} />
                )}
              </dd>
            </motion.div>
          ))}
        </dl>
      </section>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {message}
        </div>
      )}

      {/* Purchase history loading */}
      {loadingOrders ? (
        <section
          aria-live="polite"
          aria-busy="true"
          className="flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-[#D9EDF1] bg-white px-6 py-12 shadow-sm"
        >
          <div aria-hidden className="relative h-14 w-64 overflow-hidden border-b-4 border-dashed border-[#B9E8F0]">
            <motion.div
              className="absolute bottom-1 left-0 text-[#0096C7]"
              animate={reduce ? undefined : { x: [-48, 256] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
            >
              <Truck className="size-10" />
            </motion.div>
          </div>

          <h2 className="mt-5 text-lg font-black text-[#002F39]">
            Loading your purchase history
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Retrieving your orders. Please wait a moment...
          </p>

        </section>
      ) : loadFailed ? (
        <section className="rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm">
          <ShoppingBag className="mx-auto size-10 text-red-300" />

          <h2 className="mt-4 text-lg font-black text-slate-800">
            Unable to load purchase history
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please check your connection and try again.
          </p>

          <Button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]"
          >
            Try again
          </Button>
        </section>
      ) : (
        <>
          {/* Awaiting payment */}
          {unpaidOrders.length > 0 && (
            <section className="rounded-3xl border-2 border-dashed border-amber-300 bg-linear-to-br from-amber-50 to-orange-50 p-5">
              <h2 className="flex items-center gap-2 font-extrabold text-amber-900">
                <motion.span
                  aria-hidden
                  animate={reduce ? undefined : { rotate: [0, -14, 14, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2 }}
                >
                  <CreditCard className="size-5" />
                </motion.span>
                Awaiting payment ({unpaidOrders.length})
              </h2>

              <ul className="mt-3 space-y-2">
                {unpaidOrders.map((order, i) => (
                  <motion.li
                    key={order._id}
                    initial={reduce ? false : { opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Thumb order={order} />
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#00252D]">{order.listingTitle}</p>
                        <p className="text-sm font-black text-amber-600">{formatMoney(order.amount)}</p>
                      </div>
                    </div>

                    {permission.canPurchase && (
                      <Button
                        onClick={() => void handlePay(order)}
                        disabled={busyId === order._id}
                        className="h-11 rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-6 font-bold text-white shadow-md hover:brightness-110"
                      >
                        {busyId === order._id ? <Loader2 className="mr-1 size-4 animate-spin" /> : <CreditCard className="mr-1 size-4" />}
                        {busyId === order._id ? "Processing..." : "Pay now"}
                      </Button>
                    )}
                  </motion.li>
                ))}
              </ul>
            </section>
          )}

          {/* Empty state: only after a successful API response */}
          {paidOrders.length === 0 ? (
            <section className="rounded-3xl border border-[#E0E9EC] bg-white px-6 py-16 text-center shadow-sm">
              <motion.div
                className="mx-auto grid size-20 place-items-center rounded-3xl rounded-tr-none bg-linear-to-br from-[#CAF0F8] to-violet-100"
                animate={reduce ? undefined : { y: [0, -12, 0], rotate: [0, -6, 6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <ShoppingBag className="size-9 text-[#087F98]" />
              </motion.div>

              <h2 className="mt-4 font-bold text-[#00252D]">
                No purchases yet
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Orders appear here once they are paid.
              </p>

              <Link href="/listings" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 text-sm font-bold text-white hover:brightness-110">
                Browse listings <ArrowRight className="size-4" />
              </Link>
            </section>
          ) : (
            /* Paid orders */
            <section className="overflow-hidden rounded-3xl border border-[#E0E9EC] bg-white shadow-md">
              <div aria-hidden className="h-2 bg-linear-to-r from-[#48CAE4] via-violet-400 via-60% to-amber-300" />
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6F0F3] px-5 py-4">
                <div>
                  <h2 className="font-black text-[#002F39]">
                    Your purchases
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {paidOrders.length} paid{" "}
                    {paidOrders.length === 1 ? "order" : "orders"} found
                  </p>
                </div>

                <span className="rounded-full bg-[#EAF8FA] px-3 py-1 text-xs font-bold text-[#087F98]">
                  Purchase history
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="border-b border-[#E6F0F3] bg-linear-to-r from-[#EAF9FC] via-violet-50 to-amber-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      {[
                        "Order",
                        "Listing",
                        "Amount",
                        "Payment",
                        "Status",
                        "Placed",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-5 py-4 font-bold"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {paidOrders.map((order, i) => (
                      <motion.tr
                        key={order._id}
                        initial={reduce ? false : { opacity: 0, x: -32 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.08 }}
                        className="border-b border-[#EFF5F7] transition-colors last:border-0 hover:bg-[#F2FBFD]"
                      >
                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-[#EAF9FC] px-2 py-1 font-mono text-xs font-bold text-[#087F98]">
                            #{order._id.slice(-8).toUpperCase()}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Thumb order={order} />
                            <div className="min-w-0">
                              <p className="max-w-52 truncate font-semibold text-[#00252D]">{order.listingTitle}</p>
                              <p className="mt-0.5 text-xs text-slate-400">Seller: {order.sellerName ?? "Bechedaw seller"}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-bold text-[#00252D]">
                          {formatMoney(order.amount)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            value={order.paymentStatus}
                            tone={paymentStatusTone(order.paymentStatus)}
                          />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge
                            value={order.status}
                            tone={orderStatusTone(order.status)}
                          />
                          <Journey status={order.status} />
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/dashboard/user/orders/${order._id}`}
                              className="inline-flex h-8 items-center rounded-lg border border-[#B9E8F0] px-3 text-sm font-medium text-[#087F98] transition hover:bg-[#EAF9FC]"
                            >
                              <Eye className="mr-1 size-3.5" />
                              Details
                            </Link>

                            {order.status === "shipped" && (
                              <Button
                                size="sm"
                                onClick={() => void handleDeliver(order)}
                                disabled={busyId === order._id}
                                className="h-8 rounded-lg bg-[#002F39] text-white hover:bg-[#004653]"
                              >
                                <CheckCircle2 className="mr-1 size-3.5" />
                                {busyId === order._id
                                  ? "Updating..."
                                  : "Delivered"}
                              </Button>
                            )}

                            {order.status === "delivered" && (
                              <Button
                                size="sm"
                                nativeButton={false}
                                render={
                                  <Link
                                    href={`/dashboard/user/reviews?orderId=${order._id}`}
                                  />
                                }
                                className="h-8 rounded-lg bg-[#E8F9FC] text-[#087F98] hover:bg-[#D5F2F8]"
                              >
                                <Star className="mr-1 size-3.5" />
                                Review
                              </Button>
                            )}

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleReceipt(order)}
                              disabled={busyId === order._id}
                              className="h-8 rounded-lg text-slate-500 hover:text-[#087F98]"
                            >
                              <Download className="mr-1 size-3.5" />
                              {busyId === order._id
                                ? "Processing..."
                                : "PDF invoice"}
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {/* New order dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Place a new order</DialogTitle>

            <DialogDescription>
              Enter the listing ID and delivery address. The order amount
              is taken from the listing price.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleCreate}>
            <div className="space-y-2">
              <Label htmlFor="listingId">Listing ID</Label>

              <Input
                id="listingId"
                value={listingId}
                onChange={(event) => setListingId(event.target.value)}
                placeholder="Paste the listing ID"
                required
                className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shippingAddress">
                Shipping address
              </Label>

              <Textarea
                id="shippingAddress"
                value={shippingAddress}
                onChange={(event) =>
                  setShippingAddress(event.target.value)
                }
                placeholder="Street, area, city and phone number"
                minLength={5}
                required
                className="min-h-24 resize-none rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-[#EAF0F2] pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#002F39] text-white hover:bg-[#004653] disabled:opacity-60"
              >
                {submitting ? "Placing order..." : "Place order"}

                {!submitting && (
                  <ArrowRight className="ml-2 size-4" />
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}