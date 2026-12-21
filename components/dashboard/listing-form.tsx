"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { ArrowLeft, ImagePlus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Category, Listing } from "@/lib/dashboard-api";

export type ListingFormValues = {
  title: string;
  description: string;
  images: string[];
  price: string;
  categoryId: string;
  condition: Listing["condition"];
  location: string;
};

const emptyValues: ListingFormValues = {
  title: "",
  description: "",
  images: [""],
  price: "",
  categoryId: "",
  condition: "used",
  location: "",
};

export function ListingForm({
  categories,
  initial,
  submitLabel,
  busy,
  error,
  onSubmit,
}: {
  categories: Category[];
  initial?: Partial<ListingFormValues>;
  submitLabel: string;
  busy: boolean;
  error: string | null;
  onSubmit: (values: {
    title: string;
    description: string;
    images: string[];
    price: number;
    categoryId: string;
    condition: Listing["condition"];
    location: string;
  }) => void;
}) {
  const [values, setValues] = useState<ListingFormValues>({ ...emptyValues, ...initial });

  function set<K extends keyof ListingFormValues>(key: K, value: ListingFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      images: values.images.map((url) => url.trim()).filter(Boolean),
      price: Number(values.price),
      categoryId: values.categoryId,
      condition: values.condition,
      location: values.location.trim(),
    });
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="space-y-6 p-5 md:p-7">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={values.title} onChange={(e) => set("title", e.target.value)} minLength={3} maxLength={120} required placeholder="e.g. iPhone 13 Pro, 128GB" className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={values.description} onChange={(e) => set("description", e.target.value)} minLength={10} maxLength={4000} required placeholder="Describe the condition, included accessories, and reason for selling..." className="min-h-32 resize-none rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price (BDT)</Label>
              <Input id="price" type="number" min={1} step={1} value={values.price} onChange={(e) => set("price", e.target.value)} required placeholder="25000" className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={values.categoryId}
                onChange={(e) => set("categoryId", e.target.value)}
                required
                className="h-11 w-full rounded-xl border border-[#DFE9EC] bg-[#FAFCFD] px-3 text-sm text-[#00252D]"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="condition">Condition</Label>
              <select
                id="condition"
                value={values.condition}
                onChange={(e) => set("condition", e.target.value as Listing["condition"])}
                className="h-11 w-full rounded-xl border border-[#DFE9EC] bg-[#FAFCFD] px-3 text-sm text-[#00252D]"
              >
                <option value="new">New</option>
                <option value="like-new">Like new</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={values.location} onChange={(e) => set("location", e.target.value)} minLength={2} maxLength={120} required placeholder="Dhanmondi, Dhaka" className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Image URLs</Label>
              <Button type="button" variant="ghost" size="sm" onClick={() => set("images", [...values.images, ""])} className="text-[#087F98]">
                <ImagePlus className="mr-1 h-4 w-4" /> Add another
              </Button>
            </div>
            {values.images.map((url, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={url}
                  onChange={(e) => {
                    const next = [...values.images];
                    next[index] = e.target.value;
                    set("images", next);
                  }}
                  placeholder="https://example.com/photo.jpg"
                  type="url"
                  className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
                />
                {values.images.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => set("images", values.images.filter((_, i) => i !== index))} className="text-red-600">
                    ×
                  </Button>
                )}
              </div>
            ))}
            <p className="text-xs text-slate-400">Provide direct image links (up to 10). The first image is the cover.</p>
          </div>
        </CardContent>
      </Card>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
       <Link
  href="/dashboard/seller/listings"
  className="inline-flex h-11 items-center justify-center rounded-lg px-4 text-slate-500 transition-colors hover:bg-slate-100"
>
  <ArrowLeft className="mr-2 h-4 w-4" />
  Back to listings
</Link>
        <Button type="submit" disabled={busy} className="h-11 rounded-xl bg-[#002F39] px-6 text-white hover:bg-[#004653] disabled:opacity-60">
          <Save className="mr-2 h-4 w-4" /> {busy ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
