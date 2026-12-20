"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, ShieldOff, UserX, X } from "lucide-react";

import {
  AdminDetailGrid,
  AdminDetailPanel,
  AdminDetailSection,
  AdminEmptyState,
  AdminStatusPill,
} from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type AdminSellerDetails,
  type AdminUser,
  type SellerApplication,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type SellerStatus = "none" | "pending" | "approved" | "rejected" | "suspended";

export default function AdminSellersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [appStatus, setAppStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<AdminSellerDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          setLoading(true);
          try {
            const [sellerData, applicationData] = await Promise.all([
              adminApi.sellers({ search: searchInput.trim() || undefined, status: status || undefined, limit: "100" }),
              adminApi.applications({ status: appStatus || undefined }),
            ]);
            setItems(sellerData.sellers);
            setApplications(applicationData.applications);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load sellers.");
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [searchInput, status, appStatus],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const setSellerStatus = async (id: string, sellerStatus: SellerStatus) => {
    try {
      await adminApi.updateUser(id, { role: "seller", sellerStatus });
      toast.success(`Seller status set to ${sellerStatus}.`);
      setDetails(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update seller.");
    }
  };

  const toggleBan = async (seller: AdminUser) => {
    try {
      await adminApi.updateUser(seller.id, { isBanned: !seller.isBanned });
      toast.success(seller.isBanned ? "Seller unbanned." : "Seller banned.");
      setDetails(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update seller.");
    }
  };

  const review = async (application: SellerApplication, decision: "approved" | "rejected") => {
    try {
      await adminApi.reviewApplication(application._id, {
        decision,
        reviewNote: notes[application._id]?.trim() || undefined,
      });
      toast.success(`Application ${decision}.`);
      setNotes((current) => ({ ...current, [application._id]: "" }));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to review application.");
    }
  };

  const openDetails = async (id: string) => {
    setDetailLoading(true);
    setDetails(null);
    try {
      setDetails(await adminApi.sellerDetail(id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load seller details.");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Sellers<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Filter seller accounts, review applications, and inspect listings and sales.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-[240px] flex-1 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Search seller</span>
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Name, email, or business"
              className="h-10 rounded-xl"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Seller status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm">
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>
          <Button className="h-10 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]" onClick={() => void load()}>
            Search
          </Button>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="font-bold text-[#00252D]">Seller applications</h2>
            <p className="mt-1 text-sm text-slate-500">Approve or reject pending applications. A note is optional.</p>
          </div>
          <select value={appStatus} onChange={(event) => setAppStatus(event.target.value)} className="h-9 rounded-lg border border-[#D7E6EB] bg-white px-3 text-sm">
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
        </CardContent>
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : applications.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No applications in this view.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Business</th>
                    <th className="px-5 py-4">Applicant</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Applied</th>
                    <th className="px-5 py-4">Review</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr key={application._id} className="border-b last:border-0">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#00252D]">{application.businessName}</p>
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-500">{application.description}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{application.userName || "Applicant"}</p>
                        <p className="truncate max-w-[220px]">{application.userEmail}</p>
                      </td>
                      <td className="px-5 py-4"><AdminStatusPill value={application.status} /></td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(application.createdAt)}</td>
                      <td className="px-5 py-4">
                        {application.status === "pending" ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <Input
                              value={notes[application._id] ?? ""}
                              onChange={(event) => setNotes((current) => ({ ...current, [application._id]: event.target.value }))}
                              placeholder="Optional note"
                              className="h-8 w-40 rounded-lg text-xs"
                            />
                            <Button size="sm" className="h-8 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => void review(application, "approved")}>
                              <Check className="mr-1 h-3.5 w-3.5" />Approve
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 rounded-lg border-red-200 text-red-700" onClick={() => void review(application, "rejected")}>
                              <X className="mr-1 h-3.5 w-3.5" />Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500">{application.reviewNote || "Reviewed"}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {detailLoading ? <p className="text-sm text-slate-500">Loading seller details…</p> : null}

      {details ? (
        <AdminDetailPanel
          title={details.user.name || details.user.email}
          description={details.user.businessName || "Seller account"}
          onClose={() => setDetails(null)}
        >
          <AdminDetailGrid
            items={[
              { label: "Email", value: details.user.email },
              { label: "Seller status", value: <AdminStatusPill value={details.user.sellerStatus} /> },
              { label: "Access", value: details.user.isBanned ? <AdminStatusPill value="banned" /> : "Active" },
              { label: "Phone", value: details.user.phone },
              { label: "Address", value: details.user.address },
              { label: "Business description", value: details.user.businessDescription },
              { label: "Application", value: details.application ? <AdminStatusPill value={details.application.status} /> : "None" },
              { label: "Listings", value: details.listings.length },
              { label: "Sales", value: details.sales.length },
            ]}
          />
          <AdminDetailSection title="Listings">
            {details.listings.length === 0 ? (
              <AdminEmptyState message="This seller has no listings." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E0E9EC]">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-[#F7FBFC] text-slate-500">
                    <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Created</th></tr>
                  </thead>
                  <tbody>
                    {details.listings.map((listing) => (
                      <tr key={listing._id} className="border-t">
                        <td className="px-4 py-3">{listing.title}</td>
                        <td className="px-4 py-3">{formatMoney(listing.price)}</td>
                        <td className="px-4 py-3"><AdminStatusPill value={listing.status} /></td>
                        <td className="px-4 py-3">{formatDate(listing.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminDetailSection>
          <AdminDetailSection title="Sales">
            {details.sales.length === 0 ? (
              <AdminEmptyState message="This seller has no sales yet." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E0E9EC]">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-[#F7FBFC] text-slate-500">
                    <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th></tr>
                  </thead>
                  <tbody>
                    {details.sales.map((sale) => (
                      <tr key={sale._id} className="border-t">
                        <td className="px-4 py-3 font-mono">#{sale._id.slice(-8)}</td>
                        <td className="px-4 py-3">{sale.buyerName || sale.buyerId.slice(0, 8)}</td>
                        <td className="px-4 py-3">{formatMoney(sale.amount)}</td>
                        <td className="px-4 py-3"><AdminStatusPill value={sale.paymentStatus} /></td>
                        <td className="px-4 py-3"><AdminStatusPill value={sale.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminDetailSection>
        </AdminDetailPanel>
      ) : null}

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No sellers match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Seller</th>
                    <th className="px-5 py-4">Business</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Listings</th>
                    <th className="px-5 py-4">Sales</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((seller) => (
                    <tr key={seller.id} className="border-b last:border-0">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#00252D]">{seller.name || "Unnamed"}</p>
                        <p className="text-xs text-slate-500">{seller.email}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{seller.businessName || "—"}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <AdminStatusPill value={seller.sellerStatus} />
                          {seller.isBanned ? <AdminStatusPill value="banned" /> : null}
                        </div>
                      </td>
                      <td className="px-5 py-4">{seller.totalListings ?? 0}</td>
                      <td className="px-5 py-4">{seller.totalOrders ?? 0}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={seller.sellerStatus ?? "none"}
                            onChange={(event) => void setSellerStatus(seller.id, event.target.value as SellerStatus)}
                            className="h-8 rounded-lg border border-[#D7E6EB] px-2 text-xs"
                          >
                            <option value="pending">pending</option>
                            <option value="approved">approved</option>
                            <option value="rejected">rejected</option>
                            <option value="suspended">suspended</option>
                          </select>
                          {seller.sellerStatus === "approved" ? (
                            <Button size="sm" variant="outline" className="h-8 rounded-lg border-orange-200 text-orange-700" onClick={() => void setSellerStatus(seller.id, "suspended")}>
                              <ShieldOff className="mr-1 h-3.5 w-3.5" />Suspend
                            </Button>
                          ) : null}
                          <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => void toggleBan(seller)}>
                            <UserX className="mr-1 h-3.5 w-3.5" />{seller.isBanned ? "Unban" : "Ban"}
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => void openDetails(seller.id)}>
                            <Eye className="mr-1 h-3.5 w-3.5" />Details
                          </Button>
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
    </div>
  );
}
