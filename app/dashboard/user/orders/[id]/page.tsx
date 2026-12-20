"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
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
  UserRound,
} from "lucide-react";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { dashboardApi, formatDate, formatMoney, paymentsApi, type Order } from "@/lib/dashboard-api";
import { downloadReceipt } from "@/lib/receipt";
import { toast } from "@/lib/toast";

export default function OrderDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const { data: session, isPending } = authClient.useSession();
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
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load this order.");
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
          const msg = err instanceof Error ? err.message : "Could not verify payment.";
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

  async function runAction(action: () => Promise<{ order: Order; message?: string }>) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const data = await action();
      setOrder(data.order);
      setMessage(data.message ?? "Order updated successfully.");
      toast.success(data.message ?? "Order updated.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not update this order.";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handlePay() {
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
      const msg = err instanceof Error ? err.message : "Could not start payment.";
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
      const data = await dashboardApi.receipt(order._id);
      downloadReceipt(data.receipt.order, data.receipt.receiptNumber, data.receipt.issuedAt, session?.user.name ?? "Bechedaw buyer");
      setMessage("Receipt downloaded.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not download the receipt.";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading order details...</p>;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            ORDER DETAILS
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Order #{id.slice(-8).toUpperCase()}
            <span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">Everything about this purchase, from placement to delivery.</p>
        </div>
       <Link
  href="/dashboard/user/orders"
  className="inline-flex h-11 items-center justify-center rounded-xl border border-[#B9E8F0] px-4 text-sm font-medium text-[#087F98] hover:bg-[#EAF9FC]"
>
  <ArrowLeft className="mr-2 h-4 w-4" />
  Back to orders
</Link>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}

      {!order ? (
        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="px-6 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-[#9CC4CE]" />
            <p className="mt-4 text-sm font-semibold text-[#24434C]">{error ? "We could not open this order." : "Loading your order..."}</p>
            <p className="mt-1 text-xs text-slate-500">Only orders placed with your account can be viewed here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-6">
            <Card className="overflow-hidden rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="p-5 md:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-[#00252D]">Listing</h2>
                  <StatusBadge value={order.status} tone={orderStatusTone(order.status)} />
                </div>
                <div className="flex gap-4">
                  <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#E8F9FC] text-[#159BB5]">
                    {order.listingImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={order.listingImage} alt={order.listingTitle} className="size-full object-cover" />
                    ) : (
                      <ShoppingBag className="h-8 w-8" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-[#00252D]">{order.listingTitle}</p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-500"><UserRound className="h-4 w-4 text-[#159BB5]" />Sold by {order.sellerName ?? "a Bechedaw seller"}</p>
                    <p className="mt-1 text-xs text-slate-400">Listing ID: <span className="font-mono">{order.listingId}</span></p>
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] px-4 py-3">
                  <span className="text-sm font-medium text-slate-500">Order amount</span>
                  <span className="text-xl font-extrabold text-[#00252D]">{formatMoney(order.amount)}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="p-5 md:p-6">
                <h2 className="text-lg font-bold text-[#00252D]">Order timeline</h2>
                <p className="mt-1 text-xs text-slate-500">Follow the progress of your purchase.</p>
                <ol className="mt-6 space-y-0">
                  {(order.timeline?.length ? [...order.timeline].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()) : []).map((entry, index) => (
                    <li key={`${entry.status}-${entry.at}-${index}`} className="relative flex gap-4 pb-7 last:pb-0">
                      {index !== (order.timeline?.length ?? 0) - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-[#D7E6EB]" />}
                      <span className="relative z-10 mt-1 size-4 shrink-0 rounded-full border-2 border-[#45C7DF] bg-white" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold capitalize text-[#00252D]">{entry.status.replace(/_/g, " ")}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{entry.note}</p>
                        <p className="mt-1 text-[11px] text-slate-400">{formatDate(entry.at)}</p>
                      </div>
                    </li>
                  ))}
                  {!order.timeline?.length && <li className="text-sm text-slate-500">No timeline events recorded yet.</li>}
                </ol>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="space-y-5 p-5 md:p-6">
                <h2 className="text-lg font-bold text-[#00252D]">Summary</h2>
                <div className="flex items-center justify-between"><span className="text-sm text-slate-500">Payment</span><StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} /></div>
                <div className="flex items-center justify-between"><span className="text-sm text-slate-500">Order status</span><StatusBadge value={order.status} tone={orderStatusTone(order.status)} /></div>
                <div className="flex items-center justify-between"><span className="text-sm text-slate-500">Placed on</span><span className="text-sm font-medium text-[#24434C]">{formatDate(order.createdAt)}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-slate-500">Last updated</span><span className="text-sm font-medium text-[#24434C]">{formatDate(order.updatedAt)}</span></div>
                <div className="rounded-xl border border-[#E6F0F3] bg-[#FAFCFD] p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"><MapPin className="h-4 w-4 text-[#159BB5]" /> Shipping address</p>
                  <p className="mt-2 text-sm leading-6 text-[#24434C]">{order.shippingAddress}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="p-5 md:p-6">
                <h2 className="text-lg font-bold text-[#00252D]">Actions</h2>
                <p className="mt-1 text-xs text-slate-500">Available actions depend on the order status.</p>
                <div className="mt-5 grid gap-2.5">
                  {order.paymentStatus === "unpaid" && order.status === "pending" && (
                    <Button onClick={() => void handlePay()} disabled={busy} className="h-11 rounded-xl bg-[#149BB5] text-white hover:bg-[#0E7C99]">
                      <CreditCard className="mr-2 h-4 w-4" /> {busy ? "Processing..." : "Pay securely"}
                    </Button>
                  )}
                  {order.status === "shipped" && (
                    <Button onClick={() => void runAction(() => dashboardApi.markDelivered(order._id))} disabled={busy} className="h-11 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]">
                      <CheckCircle2 className="mr-2 h-4 w-4" /> Mark as Delivered
                    </Button>
                  )}
                  {order.status === "delivered" && (
                   <Link
  href={`/dashboard/user/reviews?orderId=${order._id}`}
  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#E8F9FC] px-4 text-sm font-medium text-[#087F98] hover:bg-[#D5F2F8]"
>
  <Star className="mr-2 h-4 w-4" />
  Leave a Review
</Link>
                  )}
                  {order.paymentStatus === "paid" && (
                    <Button variant="outline" onClick={() => void handleReceipt()} disabled={busy} className="h-11 rounded-xl border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]">
                      <Download className="mr-2 h-4 w-4" /> Download Receipt
                    </Button>
                  )}
                  {order.status === "confirmed" && <p className="rounded-xl border border-[#D9EDF1] bg-[#EAF8FA] p-4 text-xs leading-5 text-[#52747B]">Payment confirmed. The seller will ship your item soon.</p>}
                  {order.status === "cancelled" && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-5 text-red-700">This order was cancelled.</p>}
                  {order.status === "refunded" && <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">This order was refunded.</p>}
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3 rounded-2xl border border-[#D9EDF1] bg-[#EAF8FA] p-5">
              <Store className="mt-0.5 h-5 w-5 shrink-0 text-[#159BB5]" />
              <p className="text-xs leading-5 text-[#52747B]">Need help with this order? Contact support or the seller through Bechedaw.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
