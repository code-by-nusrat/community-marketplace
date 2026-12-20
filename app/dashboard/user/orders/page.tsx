"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";

import { StatusBadge, orderStatusTone, paymentStatusTone } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { downloadReceipt } from "@/lib/receipt";
import { toast } from "@/lib/toast";

export default function MyOrdersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [listingId, setListingId] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?next=/dashboard/user/orders");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    dashboardApi
      .orders()
      .then((data) => {
        if (!cancelled) setOrders(data.orders);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load orders.");
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const data = await dashboardApi.createOrder({
        listingId: listingId.trim(),
        shippingAddress: shippingAddress.trim(),
      });
      setOrders((prev) => [data.order, ...prev]);
      setMessage("Order placed. You can track it from this page.");
      setDialogOpen(false);
      setListingId("");
      setShippingAddress("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place the order.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePay(order: Order) {
    setBusyId(order._id);
    setError(null);
    try {
      const result = await paymentsApi.checkout(order._id);
      if (result.mode === "stripe" && result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      setOrders((prev) => prev.map((item) => (item._id === order._id ? result.order : item)));
      setMessage(result.message || "Payment completed.");
      toast.success(result.message || "Payment completed.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not start payment.";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeliver(order: Order) {
    setBusyId(order._id);
    setError(null);
    try {
      const data = await dashboardApi.markDelivered(order._id);
      setOrders((prev) => prev.map((item) => (item._id === order._id ? data.order : item)));
      setMessage("Order marked as delivered. You can now leave a review.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the order.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReceipt(order: Order) {
    setBusyId(order._id);
    setError(null);
    try {
      const data = await dashboardApi.receipt(order._id);
      downloadReceipt(
        data.receipt.order,
        data.receipt.receiptNumber,
        data.receipt.issuedAt,
        session?.user.name ?? "Bechedaw buyer",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not download the receipt.");
    } finally {
      setBusyId(null);
    }
  }

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading your orders...</p>;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            MY ORDERS
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Purchase history<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Track payments, confirm delivery, and review completed orders.
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="h-11 rounded-xl bg-[#002F39] px-5 font-semibold text-white hover:bg-[#004653]"
        >
          <Plus className="mr-2 h-4 w-4" /> New order
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#9CC4CE]" />
              <p className="mt-4 text-sm font-semibold text-[#24434C]">No orders yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Place an order or browse listings to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#E6F0F3] bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Order</th>
                    <th className="px-5 py-4 font-bold">Listing</th>
                    <th className="px-5 py-4 font-bold">Amount</th>
                    <th className="px-5 py-4 font-bold">Payment</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Placed</th>
                    <th className="px-5 py-4 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id} className="border-b border-[#EFF5F7] last:border-0 hover:bg-[#FAFCFD]">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-[#0E7C99]">
                        #{order._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-5 py-4">
                        <p className="max-w-56 truncate font-semibold text-[#00252D]">
                          {order.listingTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Seller: {order.sellerName ?? "Bechedaw seller"}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-bold text-[#00252D]">{formatMoney(order.amount)}</td>
                      <td className="px-5 py-4">
                        <StatusBadge value={order.paymentStatus} tone={paymentStatusTone(order.paymentStatus)} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge value={order.status} tone={orderStatusTone(order.status)} />
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            render={<Link href={`/dashboard/user/orders/${order._id}`} />}
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-lg border-[#B9E8F0] text-[#087F98]"
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" /> Details
                          </Button>
                          {order.paymentStatus === "unpaid" && order.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => void handlePay(order)}
                              disabled={busyId === order._id}
                              className="h-8 rounded-lg bg-[#149BB5] text-white hover:bg-[#0E7C99]"
                            >
                              <CreditCard className="mr-1 h-3.5 w-3.5" /> Pay now
                            </Button>
                          )}
                          {order.status === "shipped" && (
                            <Button
                              size="sm"
                              onClick={() => void handleDeliver(order)}
                              disabled={busyId === order._id}
                              className="h-8 rounded-lg bg-[#002F39] text-white hover:bg-[#004653]"
                            >
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Delivered
                            </Button>
                          )}
                          {order.status === "delivered" && (
                            <Button
                              render={<Link href={`/dashboard/user/reviews?orderId=${order._id}`} />}
                              size="sm"
                              className="h-8 rounded-lg bg-[#E8F9FC] text-[#087F98] hover:bg-[#D5F2F8]"
                            >
                              <Star className="mr-1 h-3.5 w-3.5" /> Review
                            </Button>
                          )}
                          {order.paymentStatus === "paid" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleReceipt(order)}
                              disabled={busyId === order._id}
                              className="h-8 rounded-lg text-slate-500 hover:text-[#087F98]"
                            >
                              <Download className="mr-1 h-3.5 w-3.5" /> Receipt
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="rounded-2xl border border-[#D9EDF1] bg-[#EAF8FA] p-5 text-sm text-[#52747B]">
        <p className="font-bold text-[#003640]">How orders work</p>
        <p className="mt-1 text-xs leading-5">
          Orders start unpaid and pending. Confirm payment to move the order forward; once the seller ships it, you
          can mark it as delivered and leave one review per order.
        </p>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Place a new order</DialogTitle>
            <DialogDescription>
              Enter the listing ID and delivery address. The order amount is taken from the listing price.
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
              <Label htmlFor="shippingAddress">Shipping address</Label>
              <Textarea
                id="shippingAddress"
                value={shippingAddress}
                onChange={(event) => setShippingAddress(event.target.value)}
                placeholder="Street, area, city and phone number"
                minLength={5}
                required
                className="min-h-24 resize-none rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#EAF0F2] pt-4">
              <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#002F39] text-white hover:bg-[#004653] disabled:opacity-60"
              >
                {submitting ? "Placing order..." : "Place order"}
                {!submitting && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
