"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminApi, type Category } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type CategoryForm = { name: string; description: string; image: string; isActive: boolean };

const empty: CategoryForm = { name: "", description: "", image: "", isActive: true };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryForm>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          setLoading(true);
          try {
            const data = await adminApi.categories(true);
            setItems(data.categories);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load categories.");
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async () => {
    try {
      if (!form.name || !form.description || !form.image) {
        toast.error("Name, description, and image are required.");
        return;
      }
      if (editing) {
        await adminApi.updateCategory(editing, form);
        toast.success("Category updated.");
      } else {
        await adminApi.createCategory(form);
        toast.success("Category created.");
      }
      setForm(empty);
      setEditing(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save category.");
    }
  };

  const del = async (category: Category) => {
    if (!confirm(`Delete "${category.name}"?${category.listingCount ? ` It has ${category.listingCount} listing(s) and cannot be deleted.` : ""}`)) return;
    try {
      await adminApi.deleteCategory(category._id);
      toast.success("Category deleted.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete category.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Categories<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Create, edit, and deactivate categories. Categories with listings cannot be deleted.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="space-y-4 p-5">
          <h2 className="font-bold text-[#00252D]">{editing ? "Edit category" : "Create category"}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <Input placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="h-10 rounded-xl" />
            <Input placeholder="Image URL" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="h-10 rounded-xl" />
            <Input placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="h-10 rounded-xl md:col-span-2" />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              className="h-4 w-4 rounded border-[#D7E6EB] accent-[#0E7C99]"
            />
            Active (visible to buyers)
          </label>
          <div className="flex gap-2">
            <Button onClick={() => void submit()} className="rounded-xl bg-[#002F39] text-white hover:bg-[#004653]">
              <Plus className="mr-2 h-4 w-4" />{editing ? "Save changes" : "Add category"}
            </Button>
            {editing ? (
              <Button variant="outline" className="rounded-xl" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#E0E9EC]">
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b bg-[#F7FBFC] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4">Listings</th>
                    <th className="px-5 py-4">Active</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((category) => (
                    <tr key={category._id} className="border-b last:border-0">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={category.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          <span className="font-semibold text-[#00252D]">{category.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{category.description}</td>
                      <td className="px-5 py-4">{category.listingCount ?? 0}</td>
                      <td className="px-5 py-4">{category.isActive ? "Yes" : "No"}</td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-lg"
                            onClick={() => {
                              setEditing(category._id);
                              setForm({ name: category.name, description: category.description, image: category.image, isActive: category.isActive });
                            }}
                          >
                            <Pencil className="mr-1 h-3.5 w-3.5" />Edit
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 rounded-lg border-red-200 text-red-700" onClick={() => void del(category)}>
                            <Trash2 className="mr-1 h-3.5 w-3.5" />Delete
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
