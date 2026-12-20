"use client";

import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { adminApi, type AdminUser } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

export default function AdminSellersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { adminApi.sellers({ limit: "100" }).then((d) => setItems(d.sellers)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Sellers<span className="text-[#45C7DF]">.</span></h1></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Seller</th><th className="px-5 py-4">Business</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Listings</th><th className="px-5 py-4">Orders</th></tr></thead>
          <tbody>{items.map((u) => (
            <tr key={u.id} className="border-b last:border-0">
              <td className="px-5 py-4"><p className="font-semibold text-[#00252D]">{u.name || "Unnamed"}</p><p className="text-xs text-slate-500">{u.email}</p></td>
              <td className="px-5 py-4 text-slate-600">{u.businessName || "—"}</td>
              <td className="px-5 py-4 capitalize">{u.sellerStatus}</td>
              <td className="px-5 py-4">{u.totalListings}</td>
              <td className="px-5 py-4">{u.totalOrders}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
