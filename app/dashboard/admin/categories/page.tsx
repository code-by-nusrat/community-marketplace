"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Layers, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminApi, type Category } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const TILE_GRADIENTS = [
  "from-[#0E7C99] to-[#45C7DF]",
  "from-rose-500 to-orange-400",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-600 to-teal-400",
  "from-amber-500 to-yellow-400",
  "from-indigo-600 to-sky-500",
];

const fieldClass =
  "h-11 rounded-xl border-white/20 bg-white/10 text-white placeholder:text-white/50 focus-visible:border-[#7BE0F2] focus-visible:ring-[#7BE0F2]/40";

type CategoryForm = { name: string; description: string; image: string; isActive: boolean };

const empty: CategoryForm = { name: "", description: "", image: "", isActive: true };

export default function AdminCategoriesPage() {
  const reduce = useReducedMotion();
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

  const form_ = form;
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
          </span>
          ADMIN · SHELVES
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Categories<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Create, edit, and deactivate categories. Categories with listings cannot be deleted.</p>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
        {/* composer with live preview */}
        <motion.section
          initial={reduce ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative self-start overflow-hidden rounded-3xl bg-linear-to-br from-[#002F39] via-[#003F4D] to-[#0A7F98] p-5 text-white shadow-lg shadow-[#00252D]/15 lg:sticky lg:top-6"
        >
          <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-[#45C7DF]/25 blur-3xl" />
          <h2 className="relative text-lg font-bold">{editing ? "Edit category" : "Create category"}</h2>

          {/* preview */}
          <div className="relative mt-4 h-36 overflow-hidden rounded-2xl bg-linear-to-br from-violet-600 to-fuchsia-500">
            {form_.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form_.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : null}
            <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <p className="truncate text-base font-extrabold">{form_.name || "Category name"}</p>
              <p className="line-clamp-1 text-xs text-white/75">{form_.description || "Description appears here"}</p>
            </div>
            <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-[#002F39]">
              LIVE PREVIEW
            </span>
          </div>

          <div className="relative mt-4 space-y-3">
            <Input placeholder="Name" aria-label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={fieldClass} />
            <Input placeholder="Image URL" aria-label="Image URL" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className={fieldClass} />
            <Input placeholder="Description" aria-label="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={fieldClass} />
            <label className="flex items-center gap-2.5 text-sm text-white/85">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                className="h-4 w-4 rounded accent-[#45C7DF]"
              />
              Active (visible to buyers)
            </label>
            <div className="flex gap-2 pt-1">
              <Button onClick={() => void submit()} className="h-11 flex-1 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] font-semibold text-[#03161D] hover:brightness-110">
                <Plus className="mr-2 h-4 w-4" />{editing ? "Save changes" : "Add category"}
              </Button>
              {editing ? (
                <Button variant="outline" className="h-11 rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" onClick={() => { setEditing(null); setForm(empty); }}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </div>
        </motion.section>

        {/* tiles */}
        <div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-52 animate-pulse rounded-3xl bg-[#EEF4F6]" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-16 text-center">
              <Layers className="mx-auto h-8 w-8 text-[#9CC4CE]" />
              <p className="mt-3 text-sm font-semibold text-[#24434C]">No categories yet</p>
              <p className="mt-1 text-xs text-slate-500">Use the form to add your first one.</p>
            </div>
          ) : (
            <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {items.map((category, index) => (
                  <motion.article
                    key={category._id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.05, ease: "easeOut" }}
                    whileHover={reduce ? undefined : { y: -5 }}
                    className={`group relative h-52 overflow-hidden rounded-3xl bg-linear-to-br ${TILE_GRADIENTS[index % TILE_GRADIENTS.length]} shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#00252D]/20 ${
                      editing === category._id ? "ring-4 ring-[#45C7DF]" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={category.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />

                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => {
                          setEditing(category._id);
                          setForm({ name: category.name, description: category.description, image: category.image, isActive: category.isActive });
                        }}
                        className="grid size-9 place-items-center rounded-full bg-white/90 text-[#002F39] shadow transition hover:scale-110 hover:bg-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => void del(category)}
                        className="grid size-9 place-items-center rounded-full bg-white/90 text-red-600 shadow transition hover:scale-110 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <span
                      className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[10px] font-black tracking-wider ${
                        category.isActive ? "bg-emerald-400 text-emerald-950" : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {category.isActive ? "ACTIVE" : "HIDDEN"}
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                      <p className="truncate text-lg font-extrabold">{category.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-white/80">{category.description}</p>
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm">
                        {category.listingCount ?? 0} listing{(category.listingCount ?? 0) === 1 ? "" : "s"}
                      </span>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}