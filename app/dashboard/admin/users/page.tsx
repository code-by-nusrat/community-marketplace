"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminApi, type AdminUser } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const load = (s = "") => { setLoading(true); adminApi.users({ search: s || undefined, limit: "50" }).then((d) => setItems(d.users)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);
  const setRole = async (id: string, role: "user" | "seller" | "admin") => { try { await adminApi.updateUser(id, { role }); toast.success("Role updated."); load(search); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };
  const toggleBan = async (u: AdminUser) => { try { await adminApi.updateUser(u.id, { isBanned: !u.isBanned }); toast.success(u.isBanned ? "User unbanned." : "User banned."); load(search); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Users<span className="text-[#45C7DF]">.</span></h1></div>
      <div className="flex gap-2"><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="max-w-sm rounded-xl" /><Button onClick={() => load(search)} className="rounded-xl bg-[#002F39] text-white hover:bg-[#004653]">Search</Button></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Seller status</th><th className="px-5 py-4">Stats</th><th className="px-5 py-4">Actions</th></tr></thead>
          <tbody>{items.map((u) => (
            <tr key={u.id} className="border-b last:border-0">
              <td className="px-5 py-4"><p className="font-semibold text-[#00252D]">{u.name || "Unnamed"}</p><p className="text-xs text-slate-500">{u.email}</p></td>
              <td className="px-5 py-4 capitalize">{u.role}</td>
              <td className="px-5 py-4 capitalize">{u.sellerStatus}{u.isBanned ? <span className="ml-2 text-xs font-semibold text-red-600">Banned</span> : null}</td>
              <td className="px-5 py-4 text-xs text-slate-500">{u.totalOrders} orders · {u.totalListings} listings</td>
              <td className="px-5 py-4"><div className="flex flex-wrap gap-2"><select defaultValue={u.role} onChange={(e) => void setRole(u.id, e.target.value as "user" | "seller" | "admin")} className="h-8 rounded-lg border border-[#D7E6EB] px-2 text-xs"><option value="user">user</option><option value="seller">seller</option><option value="admin">admin</option></select><Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => void toggleBan(u)}>{u.isBanned ? "Unban" : "Ban"}</Button></div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
