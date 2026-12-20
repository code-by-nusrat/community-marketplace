"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, ShieldCheck, UserX } from "lucide-react";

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
  type AdminUser,
  type AdminUserDetails,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type AppliedFilters = { search: string; role: string };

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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Users<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Search accounts, review their activity, and manage roles or access.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="flex flex-wrap items-end gap-3 p-5">
          <label className="min-w-[240px] flex-1 space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Search name or email</span>
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") setFilters({ search: searchInput.trim(), role: roleInput });
              }}
              placeholder="e.g. Karim or buyer@bechedaw.com"
              className="h-10 rounded-xl"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-600">Role</span>
            <select
              value={roleInput}
              onChange={(event) => {
                setRoleInput(event.target.value);
                setFilters({ search: searchInput.trim(), role: event.target.value });
              }}
              className="h-10 rounded-xl border border-[#D7E6EB] bg-white px-3 text-sm"
            >
              <option value="">All roles</option>
              <option value="user">Buyers</option>
              <option value="seller">Sellers</option>
              <option value="admin">Admins</option>
            </select>
          </label>
          <Button
            className="h-10 rounded-xl bg-[#002F39] text-white hover:bg-[#004653]"
            onClick={() => setFilters({ search: searchInput.trim(), role: roleInput })}
          >
            Search
          </Button>
        </CardContent>
      </Card>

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

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No users match these filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Seller status</th>
                    <th className="px-5 py-4">Stats</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((user) => (
                    <tr key={user.id} className="border-b last:border-0">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#00252D]">{user.name || "Unnamed"}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-5 py-4 capitalize">{user.role}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <AdminStatusPill value={user.sellerStatus} />
                          {user.isBanned ? <AdminStatusPill value="banned" /> : null}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {user.totalOrders ?? 0} orders · {user.totalListings ?? 0} listings · {formatMoney(user.totalSpent ?? 0)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={user.role}
                            onChange={(event) => {
                              const role = event.target.value as "user" | "seller" | "admin";
                              void update(
                                user.id,
                                role === "seller" ? { role, sellerStatus: "pending" } : { role },
                                "Role updated.",
                              );
                            }}
                            className="h-8 rounded-lg border border-[#D7E6EB] px-2 text-xs"
                          >
                            <option value="user">user</option>
                            <option value="seller">seller</option>
                            <option value="admin">admin</option>
                          </select>
                          {user.role !== "seller" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-lg border-emerald-200 text-emerald-700"
                              onClick={() => void update(user.id, { role: "seller", sellerStatus: "approved" }, "User promoted to seller.")}
                            >
                              <ShieldCheck className="mr-1 h-3.5 w-3.5" />Promote
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-lg"
                            onClick={() => void update(user.id, { isBanned: !user.isBanned }, user.isBanned ? "User unbanned." : "User banned.")}
                          >
                            <UserX className="mr-1 h-3.5 w-3.5" />{user.isBanned ? "Unban" : "Ban"}
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => void openDetails(user.id)}>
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
