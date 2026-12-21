"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search, ShieldCheck, UserX } from "lucide-react";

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
  type AdminUser,
  type AdminUserDetails,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type AppliedFilters = { search: string; role: string };

const ROLE_STYLES = {
  user: { label: "Buyer", chip: "bg-sky-100 text-sky-800", dot: "bg-sky-500", tile: "from-sky-500 to-cyan-400" },
  seller: { label: "Seller", chip: "bg-amber-100 text-amber-800", dot: "bg-amber-500", tile: "from-amber-500 to-orange-400" },
  admin: { label: "Admin", chip: "bg-violet-100 text-violet-800", dot: "bg-violet-500", tile: "from-violet-600 to-fuchsia-500" },
} as const;

const ROLE_FILTERS = [
  { value: "", label: "Everyone" },
  { value: "user", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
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
  const value = seed || "?";
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function initialsOf(name?: string, email?: string) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return letters.toUpperCase();
}

// Profile image set by the user (BetterAuth stores it on the user record).
function userImage(user: AdminUser) {
  const image = (user as AdminUser & { image?: string | null }).image;
  return typeof image === "string" ? image.trim() : "";
}

function roleStyle(role: string) {
  return ROLE_STYLES[role as keyof typeof ROLE_STYLES] ?? ROLE_STYLES.user;
}

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [filters, setFilters] = useState<AppliedFilters>({ search: "", role: "" });
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<AdminUserDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          setLoading(true);
          try {
            const data = await adminApi.users({ search: filters.search || undefined, role: filters.role || undefined, limit: "100" });
            setItems(data.users);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load users.");
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [filters],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const update = async (id: string, patch: Parameters<typeof adminApi.updateUser>[1], message: string) => {
    try {
      await adminApi.updateUser(id, patch);
      toast.success(message);
      setDetails(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update user.");
    }
  };

  const openDetails = async (id: string) => {
    setDetailLoading(true);
    setDetails(null);
    try {
      setDetails(await adminApi.userDetail(id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load user details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const counts = {
    total: items.length,
    user: items.filter((u) => u.role === "user").length,
    seller: items.filter((u) => u.role === "seller").length,
    admin: items.filter((u) => u.role === "admin").length,
    banned: items.filter((u) => u.isBanned).length,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* header */}
      <div>
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
          ADMIN · PEOPLE
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Users<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Search accounts, review their activity, and manage roles or access.</p>
      </div>

      {/* colourful count tiles for the current list */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "In this list", value: counts.total, tile: "from-[#002F39] to-[#0A7F98]" },
          { label: "Buyers", value: counts.user, tile: ROLE_STYLES.user.tile },
          { label: "Sellers", value: counts.seller, tile: ROLE_STYLES.seller.tile },
          { label: "Admins", value: counts.admin, tile: ROLE_STYLES.admin.tile },
          { label: "Banned", value: counts.banned, tile: "from-red-600 to-rose-400" },
        ].map((tile) => (
          <div key={tile.label} className={`relative overflow-hidden rounded-2xl bg-linear-to-br ${tile.tile} p-4 text-white shadow-sm`}>
            <div aria-hidden className="absolute -top-6 -right-6 h-20 w-20 rounded-full bg-white/15" />
            <p className="relative text-[11px] font-semibold tracking-wider text-white/80 uppercase">{tile.label}</p>
            <p className="relative mt-1 text-3xl font-black tabular-nums">{loading ? "…" : tile.value}</p>
          </div>
        ))}
      </div>

      {/* search + role pills */}
      <div className="space-y-4 rounded-3xl border border-[#E0E9EC] bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[240px] flex-1">
            <span className="sr-only">Search name or email</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") setFilters({ search: searchInput.trim(), role: roleInput });
              }}
              placeholder="Search name or email, e.g. Karim or buyer@bechedaw.com"
              className="h-11 rounded-xl border-[#D7E6EB] bg-[#FAFCFD] pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
            />
          </label>
          <Button
            className="h-11 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-md shadow-[#48CAE4]/30 hover:brightness-110"
            onClick={() => setFilters({ search: searchInput.trim(), role: roleInput })}
          >
            Search
          </Button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by role">
          {ROLE_FILTERS.map((option) => {
            const selected = roleInput === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setRoleInput(option.value);
                  setFilters({ search: searchInput.trim(), role: option.value });
                }}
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
      </div>

      {detailLoading ? <p className="text-sm text-slate-500">Loading details…</p> : null}

      {details ? (
        <AdminDetailPanel
          title={details.user.name || details.user.email}
          description={`${details.user.email} · joined ${details.user.createdAt ? formatDate(details.user.createdAt) : "—"}`}
          onClose={() => setDetails(null)}
        >
          <AdminDetailGrid
            items={[
              { label: "Role", value: details.user.role },
              { label: "Seller status", value: <AdminStatusPill value={details.user.sellerStatus} /> },
              { label: "Access", value: details.user.isBanned ? <AdminStatusPill value="banned" /> : "Active" },
              { label: "Phone", value: details.user.phone },
              { label: "Address", value: details.user.address },
              { label: "Total spent", value: formatMoney(details.user.totalSpent ?? 0) },
            ]}
          />
          <AdminDetailSection title="Orders">
            {details.orders.length === 0 ? (
              <AdminEmptyState message="This user has not placed or received any orders." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E0E9EC]">
                <table className="w-full min-w-[620px] text-left text-xs">
                  <thead className="bg-[#F7FBFC] text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Listing</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.orders.map((order) => (
                      <tr key={order._id} className="border-t">
                        <td className="px-4 py-3 font-mono">#{order._id.slice(-8)}</td>
                        <td className="px-4 py-3">{order.listingTitle}</td>
                        <td className="px-4 py-3">{formatMoney(order.amount)}</td>
                        <td className="px-4 py-3"><AdminStatusPill value={order.paymentStatus} /></td>
                        <td className="px-4 py-3"><AdminStatusPill value={order.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminDetailSection>
          <AdminDetailSection title="Seller applications">
            {details.applications.length === 0 ? (
              <AdminEmptyState message="No seller applications submitted by this user." />
            ) : (
              <ul className="space-y-2">
                {details.applications.map((application) => (
                  <li key={application._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E0E9EC] px-4 py-3 text-sm">
                    <span className="font-semibold">{application.businessName}</span>
                    <AdminStatusPill value={application.status} />
                  </li>
                ))}
              </ul>
            )}
          </AdminDetailSection>
        </AdminDetailPanel>
      ) : null}

      {/* user list */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#EEF4F6]" />
          ))
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-14 text-center">
            <p className="text-sm font-semibold text-[#24434C]">No users match these filters</p>
            <p className="mt-1 text-xs text-slate-500">Try a different name, email or role.</p>
          </div>
        ) : (
          items.map((user) => {
            const style = roleStyle(user.role);
            return (
              <article
                key={user.id}
                className={`flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md md:p-5 ${
                  user.isBanned ? "border-red-200 bg-red-50/40" : "border-[#E0E9EC] hover:border-[#B9E8F0]"
                }`}
              >
                {/* identity */}
                <div className="flex min-w-[220px] flex-1 items-center gap-3.5">
                  <span
                    className={`relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl rounded-tr-none bg-linear-to-br ${avatarGradient(user.email || user.id)} text-sm font-black text-white shadow-sm`}
                    aria-hidden
                  >
                    {initialsOf(user.name, user.email)}
                    {userImage(user) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={userImage(user)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#00252D]">{user.name || "Unnamed"}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.chip}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                        {style.label}
                      </span>
                      <AdminStatusPill value={user.sellerStatus} />
                      {user.isBanned ? <AdminStatusPill value="banned" /> : null}
                    </div>
                  </div>
                </div>

                {/* stats */}
                <div className="flex gap-2 text-center">
                  {[
                    { label: "Orders", value: String(user.totalOrders ?? 0), cls: "bg-sky-50 text-sky-800" },
                    { label: "Listings", value: String(user.totalListings ?? 0), cls: "bg-amber-50 text-amber-800" },
                    { label: "Spent", value: formatMoney(user.totalSpent ?? 0), cls: "bg-emerald-50 text-emerald-800" },
                  ].map((stat) => (
                    <div key={stat.label} className={`min-w-[76px] rounded-xl px-3 py-2 ${stat.cls}`}>
                      <p className="text-sm font-extrabold tabular-nums">{stat.value}</p>
                      <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={user.role}
                    aria-label={`Role for ${user.name || user.email}`}
                    onChange={(event) => {
                      const role = event.target.value as "user" | "seller" | "admin";
                      void update(
                        user.id,
                        role === "seller" ? { role, sellerStatus: "pending" } : { role },
                        "Role updated.",
                      );
                    }}
                    className="h-9 rounded-xl border border-[#D7E6EB] bg-white px-2.5 text-xs font-semibold text-[#24434C]"
                  >
                    <option value="user">user</option>
                    <option value="seller">seller</option>
                    <option value="admin">admin</option>
                  </select>
                  {user.role !== "seller" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      onClick={() => void update(user.id, { role: "seller", sellerStatus: "approved" }, "User promoted to seller.")}
                    >
                      <ShieldCheck className="mr-1 h-3.5 w-3.5" />Promote
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    className={`h-9 rounded-xl ${
                      user.isBanned
                        ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                    onClick={() => void update(user.id, { isBanned: !user.isBanned }, user.isBanned ? "User unbanned." : "User banned.")}
                  >
                    <UserX className="mr-1 h-3.5 w-3.5" />{user.isBanned ? "Unban" : "Ban"}
                  </Button>
                  <Button
                    size="sm"
                    className="h-9 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]"
                    onClick={() => void openDetails(user.id)}
                  >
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