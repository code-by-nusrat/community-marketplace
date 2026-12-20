"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminApi, publicApi, type Category } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const empty = { name: "", description: "", image: "" };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => { setLoading(true); publicApi.categories().then((d) => setItems(d.categories)).catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load.")).finally(() => setLoading(false)); };
  useEffect(load, []);

  const submit = async () => {
    try {
      if (!form.name || !form.description || !form.image) return toast.error("Name, description, and image are required.");
      if (editing) { await adminApi.updateCategory(editing, form); toast.success("Category updated."); }
      else { await adminApi.createCategory(form); toast.success("Category created."); }
      setForm(empty); setEditing(null); load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); }
  };

  const del = async (id: string) => { if (!confirm("Delete this category?")) return; try { await adminApi.deleteCategory(id); toast.success("Category deleted."); load(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); } };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div><p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p><h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Categories<span className="text-[#45C7DF]">.</span></h1></div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="space-y-4 p-5">
        <h2 className="font-bold text-[#00252D]">{editing ? "Edit category" : "Create category"}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-10 rounded-xl" />
          <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="h-10 rounded-xl" />
          <Input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="h-10 rounded-xl" />
        </div>
        <div className="flex gap-2"><Button onClick={() => void submit()} className="rounded-xl bg-[#002F39] text-white hover:bg-[#004653]"><Plus className="mr-2 h-4 w-4" />{editing ? "Save changes" : "Add category"}</Button>{editing && <Button variant="outline" className="rounded-xl" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}</div>
      </CardContent></Card>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="p-0">{loading ? <p className="p-6 text-sm text-slate-500">Loading...</p> : (
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-4">Name</th><th className="px-5 py-4">Description</th><th className="px-5 py-4">Active</th><th className="px-5 py-4">Actions</th></tr></thead>
          <tbody>{items.map((c) => (
            <tr key={c._id} className="border-b last:border-0">
              <td className="px-5 py-4 font-semibold text-[#00252D]">{c.name}</td>
              <td className="px-5 py-4 text-slate-600">{c.description}</td>
              <td className="px-5 py-4">{c.isActive ? "Yes" : "No"}</td>
              <td className="px-5 py-4"><div className="flex gap-2"><Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={() => { setEditing(c._id); setForm({ name: c.name, description: c.description, image: c.image }); }}><Pencil className="mr-1 h-3.5 w-3.5" />Edit</Button><Button size="sm" variant="outline" className="h-8 rounded-lg border-red-200 text-red-700" onClick={() => void del(c._id)}><Trash2 className="mr-1 h-3.5 w-3.5" />Delete</Button></div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}</CardContent></Card>
    </div>
  );
}
