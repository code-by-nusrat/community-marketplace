"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Eye, Search, ShieldOff, UserX, X } from "lucide-react";

import {
  AdminDetailGrid,
  AdminDetailPanel,
  AdminDetailSection,
  AdminEmptyState,
  AdminStatusPill,
} from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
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

const STATUS_THEME: Record<string, { tile: string; bar: string; label: string }> = {
  pending: { tile: "from-amber-500 to-orange-400", bar: "bg-amber-400", label: "Pending" },
  approved: { tile: "from-emerald-600 to-teal-400", bar: "bg-emerald-500", label: "Approved" },
  rejected: { tile: "from-red-600 to-rose-400", bar: "bg-red-500", label: "Rejected" },
  suspended: { tile: "from-orange-600 to-amber-500", bar: "bg-orange-500", label: "Suspended" },
};

const STATUS_FILTERS = [
  { value: "", label: "All sellers" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
];

const APP_FILTERS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

const AVATAR_GRADIENTS = [
  "from-[#0E7C99] to-[#45C7DF]",
  "from-rose-500 to-orange-400",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-600 to-teal-400",
  "from-amber-500 to-yellow-400",
  "from-indigo-600 to-sky-500",
];

function avatarGradient(seed?: string) {
  let hash = 0;
  const value = seed || '?';
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function initialsOf(name?: string, fallback?: string) {
  const source = (name || fallback || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return letters.toUpperCase();
}

function Pills({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              selected
                ? "border-[#002F39] bg-[#002F39] text-white shadow-sm"
                : "border-[#D7E6EB] bg-white text-slate-600 hover:border-[#45C7DF] hover:text-[#087F98]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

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

  const countOf = (value: string) => items.filter((seller) => (seller.sellerStatus ?? "none") === value).length;
  const bannedCount = items.filter((seller) => seller.isBanned).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* header */}
      <div>
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
          ADMIN · MARKETPLACE SELLERS
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Sellers<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Filter seller accounts, review applications, and inspect listings and sales.</p>
      </div>

      {/* status tiles for the current list */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "Pending", value: countOf("pending"), tile: STATUS_THEME.pending.tile },
          { label: "Approved", value: countOf("approved"), tile: STATUS_THEME.approved.tile },
          { label: "Rejected", value: countOf("rejected"), tile: STATUS_THEME.rejected.tile },
          { label: "Suspended", value: countOf("suspended"), tile: STATUS_THEME.suspended.tile },
          { label: "Banned", value: bannedCount, tile: "from-[#002F39] to-[#0A7F98]" },
        ].map((tile) => (
          <div key={tile.label} className={`relative overflow-hidden rounded-2xl bg-linear-to-br ${tile.tile} p-4 text-white shadow-sm`}>
            <div aria-hidden className="absolute -top-6 -right-6 h-20 w-20 rounded-full bg-white/15" />
            <p className="relative text-[11px] font-semibold tracking-wider text-white/80 uppercase">{tile.label}</p>
            <p className="relative mt-1 text-3xl font-black tabular-nums">{loading ? "…" : tile.value}</p>
          </div>
        ))}
      </div>

      {/* search + status pills */}
      <div className="space-y-4 rounded-3xl border border-[#E0E9EC] bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[240px] flex-1">
            <span className="sr-only">Search seller</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name, email, or business"
              className="h-11 rounded-xl border-[#D7E6EB] bg-[#FAFCFD] pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
            />
          </label>
          <Button
            className="h-11 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-md shadow-[#48CAE4]/30 hover:brightness-110"
            onClick={() => void load()}
          >
            Search
          </Button>
        </div>
        <Pills options={STATUS_FILTERS} value={status} onChange={setStatus} label="Filter by seller status" />
      </div>

      {/* applications */}
      <section className="overflow-hidden rounded-3xl border border-[#E0E9EC] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-linear-to-r from-[#002F39] via-[#003F4D] to-[#0A7F98] p-5 text-white md:px-6">
          <div>
            <h2 className="text-lg font-bold">Seller applications</h2>
            <p className="mt-1 text-sm text-white/70">Approve or reject pending applications. A note is optional.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter applications">
            {APP_FILTERS.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={appStatus === option.value}
                onClick={() => setAppStatus(option.value)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  appStatus === option.value
                    ? "bg-[#45C7DF] text-[#002F39]"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 p-4 md:p-5">
          {loading ? (
            Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#EEF4F6]" />)
          ) : applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
              <p className="text-sm font-semibold text-[#24434C]">No applications in this view</p>
              <p className="mt-1 text-xs text-slate-500">New seller requests will show up here.</p>
            </div>
          ) : (
            applications.map((application) => {
              const theme = STATUS_THEME[application.status] ?? STATUS_THEME.pending;
              return (
                <article key={application._id} className="relative flex flex-wrap items-center gap-x-6 gap-y-4 overflow-hidden rounded-2xl border border-[#E0E9EC] bg-[#FAFCFD] p-4 pl-6">
                  <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${theme.bar}`} />
                  <div className="min-w-[220px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-[#00252D]">{application.businessName}</p>
                      <AdminStatusPill value={application.status} />
                    </div>
                    <p className="mt-1 line-clamp-2 max-w-md text-xs leading-5 text-slate-500">{application.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl rounded-tr-none bg-linear-to-br ${avatarGradient(application.userEmail || application._id)} text-xs font-black text-white`}
                      aria-hidden
                    >
                      {initialsOf(application.userName, application.userEmail)}
                    </span>
                    <div className="min-w-0 text-xs text-slate-600">
                      <p className="font-semibold text-[#24434C]">{application.userName || "Applicant"}</p>
                      <p className="max-w-[200px] truncate">{application.userEmail}</p>
                      <p className="text-slate-400">Applied {formatDate(application.createdAt)}</p>
                    </div>
                  </div>
                  <div className="min-w-[220px]">
                    {application.status === "pending" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          value={notes[application._id] ?? ""}
                          onChange={(event) => setNotes((current) => ({ ...current, [application._id]: event.target.value }))}
                          placeholder="Optional note"
                          className="h-9 w-40 rounded-xl text-xs"
                        />
                        <Button size="sm" className="h-9 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => void review(application, "approved")}>
                          <Check className="mr-1 h-3.5 w-3.5" />Approve
                        </Button>
                        <Button size="sm" variant="outline" className="h-9 rounded-xl border-red-200 bg-red-50 text-red-700 hover:bg-red-100" onClick={() => void review(application, "rejected")}>
                          <X className="mr-1 h-3.5 w-3.5" />Reject
                        </Button>
                      </div>
                    ) : (
                      <p className="rounded-xl bg-white px-3 py-2 text-xs text-slate-500 ring-1 ring-[#E0E9EC]">{application.reviewNote || "Reviewed"}</p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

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

      {/* seller list */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#EEF4F6]" />)
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-14 text-center">
            <p className="text-sm font-semibold text-[#24434C]">No sellers match these filters</p>
            <p className="mt-1 text-xs text-slate-500">Try a different name, email, business or status.</p>
          </div>
        ) : (
          items.map((seller) => {
            const theme = STATUS_THEME[seller.sellerStatus ?? ""] ?? { bar: "bg-slate-300", tile: "", label: "" };
            return (
              <article
                key={seller.id}
                className={`relative flex flex-wrap items-center gap-x-5 gap-y-4 overflow-hidden rounded-2xl border p-4 pl-6 shadow-sm transition hover:shadow-md md:p-5 md:pl-7 ${
                  seller.isBanned ? "border-red-200 bg-red-50/40" : "border-[#E0E9EC] bg-white hover:border-[#B9E8F0]"
                }`}
              >
                <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${seller.isBanned ? "bg-red-500" : theme.bar}`} />

                {/* identity */}
                <div className="flex min-w-[240px] flex-1 items-center gap-3.5">
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br ${avatarGradient(seller.email || seller.id)} text-sm font-black text-white shadow-sm`}
                    aria-hidden
                  >
                    {initialsOf(seller.name, seller.email)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#00252D]">{seller.name || "Unnamed"}</p>
                    <p className="truncate text-xs text-slate-500">{seller.email}</p>
                    <p className="mt-1 truncate text-xs font-semibold text-[#087F98]">{seller.businessName || "No business name"}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <AdminStatusPill value={seller.sellerStatus} />
                      {seller.isBanned ? <AdminStatusPill value="banned" /> : null}
                    </div>
                  </div>
                </div>

                {/* stats */}
                <div className="flex gap-2 text-center">
                  <div className="min-w-[76px] rounded-xl bg-amber-50 px-3 py-2 text-amber-800">
                    <p className="text-sm font-extrabold tabular-nums">{seller.totalListings ?? 0}</p>
                    <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">Listings</p>
                  </div>
                  <div className="min-w-[76px] rounded-xl bg-emerald-50 px-3 py-2 text-emerald-800">
                    <p className="text-sm font-extrabold tabular-nums">{seller.totalOrders ?? 0}</p>
                    <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">Sales</p>
                  </div>
                </div>

                {/* actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={seller.sellerStatus ?? "none"}
                    aria-label={`Seller status for ${seller.name || seller.email}`}
                    onChange={(event) => void setSellerStatus(seller.id, event.target.value as SellerStatus)}
                    className="h-9 rounded-xl border border-[#D7E6EB] bg-white px-2.5 text-xs font-semibold text-[#24434C]"
                  >
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                    <option value="suspended">suspended</option>
                  </select>
                  {seller.sellerStatus === "approved" ? (
                    <Button size="sm" variant="outline" className="h-9 rounded-xl border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100" onClick={() => void setSellerStatus(seller.id, "suspended")}>
                      <ShieldOff className="mr-1 h-3.5 w-3.5" />Suspend
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    className={`h-9 rounded-xl ${
                      seller.isBanned
                        ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                    onClick={() => void toggleBan(seller)}
                  >
                    <UserX className="mr-1 h-3.5 w-3.5" />{seller.isBanned ? "Unban" : "Ban"}
                  </Button>
                  <Button size="sm" className="h-9 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]" onClick={() => void openDetails(seller.id)}>
                    <Eye className="mr-1 h-3.5 w-3.5" />Details
                  </Button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}