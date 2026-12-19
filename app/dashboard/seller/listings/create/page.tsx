"use client";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Circle,
  ImagePlus,
  MapPin,
  Sparkles,
  Star,
  Tag,
  X,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const categories = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
  "Home Appliances",
];

const conditions = [
  { value: "new", label: "New", note: "Unused, with tags or box", dot: "bg-emerald-400" },
  { value: "like-new", label: "Like new", note: "Used once or twice", dot: "bg-[#48CAE4]" },
  { value: "good", label: "Good", note: "Works well, light wear", dot: "bg-[#7DB8FF]" },
  { value: "fair", label: "Fair", note: "Clear signs of use", dot: "bg-[#FFC857]" },
  { value: "for-parts", label: "For parts", note: "Needs repair", dot: "bg-[#FF8A7A]" },
] as const;

const MAX_IMAGES = 5;
const MAX_SIZE = 2 * 1024 * 1024;
const TITLE_MAX = 80;
const DESC_MAX = 1000;

type ImageItem = { id: string; file: File; url: string };
type Field = "title" | "description" | "category" | "condition" | "price" | "location" | "images";

const inputClass =
  "h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40";
const invalidClass = "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-300/50";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-red-600">
      {message}
    </p>
  );
}

function SectionTitle({ n, title, hint }: { n: number; title: string; hint: string }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] font-bold text-[#03161D]">
        {n}
      </span>
      <div>
        <h2 className="text-lg leading-tight font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

export default function CreateListingPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<ImageItem[]>([]);

  // Free the browser memory used by image previews when leaving the page
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);
  useEffect(() => {
    return () => imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url));
  }, []);

  const priceNumber = Number(price);
  const errors: Partial<Record<Field, string>> = attempted
    ? {
        title: !title.trim()
          ? "Give your listing a title."
          : title.trim().length < 5
            ? "Title must be at least 5 characters."
            : undefined,
        description: !description.trim()
          ? "Describe the item so buyers know what to expect."
          : description.trim().length < 20
            ? "Description must be at least 20 characters."
            : undefined,
        category: category ? undefined : "Choose a category.",
        condition: condition ? undefined : "Choose the item's condition.",
        price: !price.trim()
          ? "Set a price."
          : !Number.isFinite(priceNumber) || priceNumber <= 0
            ? "Enter a price greater than 0."
            : undefined,
        location: location.trim() ? undefined : "Add the pickup location.",
        images: images.length ? undefined : "Add at least one photo.",
      }
    : {};

  const checklist = [
    { label: "Title", done: title.trim().length >= 5 },
    { label: "Description", done: description.trim().length >= 20 },
    { label: "Category", done: !!category },
    { label: "Condition", done: !!condition },
    { label: "Price", done: priceNumber > 0 },
    { label: "Location", done: !!location.trim() },
    { label: "Photo", done: images.length > 0 },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const percent = Math.round((doneCount / checklist.length) * 100);

  function addFiles(files: FileList | File[]) {
    const list = Array.from(files);
    const next: ImageItem[] = [];
    let notice: string | null = null;
    for (const file of list) {
      if (images.length + next.length >= MAX_IMAGES) {
        notice = `You can add up to ${MAX_IMAGES} photos.`;
        break;
      }
      if (!file.type.startsWith("image/")) {
        notice = `"${file.name}" is not an image.`;
        continue;
      }
      if (file.size > MAX_SIZE) {
        notice = `"${file.name}" is larger than 2 MB.`;
        continue;
      }
      next.push({ id: `${file.name}-${file.size}-${Math.random()}`, file, url: URL.createObjectURL(file) });
    }
    setImageNotice(notice);
    if (next.length) setImages((prev) => [...prev, ...next]);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  function removeImage(id: string) {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((i) => i.id !== id);
    });
    setImageNotice(null);
  }

  function makeCover(id: string) {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      return target ? [target, ...prev.filter((i) => i.id !== id)] : prev;
    });
  }

  function resetForm() {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setTitle("");
    setDescription("");
    setCategory("");
    setCondition("");
    setPrice("");
    setLocation("");
    setImages([]);
    setImageNotice(null);
    setAttempted(false);
    setSubmitted(false);
  }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
        setAttempted(true);

    const missing = checklist.filter((c) => !c.done).map((c) => c.label);
    if (missing.length > 0) {
      toast.warn(`Please complete: ${missing.join(", ")}.`, { toastId: "listing-incomplete" });
      return;
    }

    // The data that will be sent to your API
    const listing = {
      title: title.trim(),
      description: description.trim(),
      category,
      condition,
      price: priceNumber,
      location: location.trim(),
      status: "pending", // an admin approves it later
      images: images.map((img) => ({
        name: img.file.name,
        type: img.file.type,
        sizeKB: Math.round(img.file.size / 1024),
      })),
    };
    console.log("Listing submitted:", listing);

    // The real files, ready to upload (view them with the arrow in the console)
    const formData = new FormData();
    formData.append("title", listing.title);
    formData.append("description", listing.description);
    formData.append("category", listing.category);
    formData.append("condition", listing.condition);
    formData.append("price", String(listing.price));
    formData.append("location", listing.location);
    images.forEach((img) => formData.append("images", img.file));
    console.log("FormData entries:", Array.from(formData.entries()));

    setSaving(true);
    // TODO: send the listing to your API here. It must be saved with status "pending"
    // so an admin can approve it, for example:
    //   await apiFetch("/listings", { method: "POST", body: formData })
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSaving(false);
    setSubmitted(true);
        toast.success("Listing submitted for admin approval.");
  }

  const cover = images[0];
  const conditionInfo = conditions.find((c) => c.value === condition);

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl py-10">
                <ToastContainer position="top-right" autoClose={4000} />
        <Card className="rounded-3xl border-2 border-[#48CAE4]/50 text-center shadow-xl">
          <CardContent className="px-8 py-10">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl rounded-tr-none bg-[#48CAE4] text-[#03161D]">
              <CheckCircle2 className="size-8" aria-hidden />
            </span>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Sent for review!</h1>
            <p className="mt-3 text-muted-foreground">
              <span className="font-semibold text-foreground">{title.trim()}</span> was saved as{" "}
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                Pending
              </span>
              . It will go live once an admin approves it.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                onClick={resetForm}
                className="h-12 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 hover:brightness-110"
              >
                Create another listing
              </Button>
              <Link
                href="/dashboard/seller/listings"
                className={cn(buttonVariants({ variant: "outline" }), "h-12 rounded-xl px-6 font-semibold")}
              >
                View my listings
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
              <ToastContainer position="top-right" autoClose={4000} />
      <div className="mb-8">
        <p className="text-sm font-bold tracking-[0.14em] text-[#0E7C99] uppercase">Seller dashboard</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight md:text-4xl">Create a listing</h1>
        <p className="mt-2 text-muted-foreground">
          Tell buyers what you are selling. Your listing is checked by an admin before it goes live.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]"
      >
        <div className="min-w-0 space-y-6">
          {/* 1. The basics */}
          <Card className="rounded-3xl border-2 border-[#48CAE4]/30 shadow-lg">
            <CardContent className="px-6 sm:px-8">
              <SectionTitle n={1} title="The basics" hint="A clear title and description sell faster." />
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-end justify-between">
                    <Label htmlFor="title">Title</Label>
                    <span className="text-xs text-muted-foreground">
                      {title.length}/{TITLE_MAX}
                    </span>
                  </div>
                  <Input
                    id="title"
                    value={title}
                    maxLength={TITLE_MAX}
                    placeholder="e.g. iPhone 13, 128GB, with box"
                    className={cn(inputClass, errors.title && invalidClass)}
                    aria-invalid={!!errors.title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <FieldError message={errors.title} />
                </div>

                <div className="space-y-2">
                  <div className="flex items-end justify-between">
                    <Label htmlFor="description">Description</Label>
                    <span className="text-xs text-muted-foreground">
                      {description.length}/{DESC_MAX}
                    </span>
                  </div>
                  <Textarea
                    id="description"
                    value={description}
                    maxLength={DESC_MAX}
                    placeholder="Age, what is included, any scratches or faults, why you are selling..."
                    className={cn(
                      "min-h-36 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40",
                      errors.description && invalidClass,
                    )}
                    aria-invalid={!!errors.description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  <FieldError message={errors.description} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={category}
                    onValueChange={(value) => {
                      if (value !== null) setCategory(value);
                    }}
                  >
                    <SelectTrigger
                      id="category"
                      aria-invalid={!!errors.category}
                      className={cn(
                        "h-12 w-full rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40",
                        errors.category && invalidClass,
                      )}
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError message={errors.category} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Condition, price, location */}
          <Card className="rounded-3xl border-2 border-[#48CAE4]/30 shadow-lg">
            <CardContent className="px-6 sm:px-8">
              <SectionTitle n={2} title="Condition and price" hint="Be honest about condition. Buyers can leave reviews." />
              <div className="space-y-5">
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Condition</legend>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {conditions.map((c) => (
                      <label
                        key={c.value}
                        className="cursor-pointer rounded-2xl rounded-tr-none border-2 p-3.5 transition-colors hover:border-[#90E0EF] has-checked:border-[#48CAE4] has-checked:bg-linear-to-br has-checked:from-[#CAF0F8] has-checked:to-white has-focus-visible:ring-2 has-focus-visible:ring-[#48CAE4]"
                      >
                        <input
                          type="radio"
                          name="condition"
                          value={c.value}
                          checked={condition === c.value}
                          onChange={() => setCondition(c.value)}
                          className="sr-only"
                        />
                        <span className="flex items-center gap-2 text-sm font-bold">
                          <span className={cn("size-2.5 rounded-full", c.dot)} aria-hidden />
                          {c.label}
                        </span>
                        <span className="mt-1 block text-xs text-muted-foreground">{c.note}</span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-2">
                    <FieldError message={errors.condition} />
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg font-bold text-[#0E7C99]">
                        ৳
                      </span>
                      <Input
                        id="price"
                        inputMode="decimal"
                        value={price}
                        placeholder="0"
                        className={cn(inputClass, "pl-10 text-lg font-semibold", errors.price && invalidClass)}
                        aria-invalid={!!errors.price}
                        onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))}
                      />
                    </div>
                    <FieldError message={errors.price} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#0E7C99]"
                        aria-hidden
                      />
                      <Input
                        id="location"
                        value={location}
                        placeholder="e.g. Dhanmondi, Dhaka"
                        className={cn(inputClass, "pl-10", errors.location && invalidClass)}
                        aria-invalid={!!errors.location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                    <FieldError message={errors.location} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Photos */}
          <Card className="rounded-3xl border-2 border-[#48CAE4]/30 shadow-lg">
            <CardContent className="px-6 sm:px-8">
              <SectionTitle
                n={3}
                title="Photos"
                hint={`Add up to ${MAX_IMAGES} photos, 2 MB each. The first one is the cover.`}
              />

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  "block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors hover:border-[#48CAE4] hover:bg-[#48CAE4]/10",
                  dragging && "border-[#48CAE4] bg-[#48CAE4]/10",
                  errors.images && "border-red-400",
                )}
              >
                <span className="mx-auto grid size-14 place-items-center rounded-2xl rounded-tr-none bg-[#CAF0F8] text-[#0E7C99]">
                  <ImagePlus className="size-7" aria-hidden />
                </span>
                <span className="mt-3 block font-bold">Drop photos here or click to browse</span>
                <span className="block text-sm text-muted-foreground">JPG, PNG or WebP</span>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </label>
              <div className="mt-2 space-y-1">
                <FieldError message={errors.images} />
                {imageNotice && (
                  <p role="alert" className="text-sm text-amber-700">
                    {imageNotice}
                  </p>
                )}
              </div>

              {images.length > 0 && (
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {images.map((img, i) => (
                    <li
                      key={img.id}
                      className="group relative aspect-square overflow-hidden rounded-2xl rounded-tr-none border-2 border-[#48CAE4]/40 bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt={`Listing photo ${i + 1}`} className="size-full object-cover" />
                      {i === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-[#03161D]/85 px-2 py-0.5 text-[11px] font-bold text-[#48CAE4]">
                          <Star className="size-3 fill-current" aria-hidden /> Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        aria-label={`Remove photo ${i + 1}`}
                        className="absolute top-1.5 right-1.5 grid size-7 cursor-pointer place-items-center rounded-full bg-white/90 text-[#03161D] shadow transition hover:bg-red-500 hover:text-white"
                      >
                        <X className="size-4" aria-hidden />
                      </button>
                      {i !== 0 && (
                        <button
                          type="button"
                          onClick={() => makeCover(img.id)}
                          className="absolute inset-x-1.5 bottom-1.5 cursor-pointer rounded-full bg-white/90 py-1 text-[11px] font-bold text-[#03161D] opacity-0 shadow transition group-hover:opacity-100 focus-visible:opacity-100"
                        >
                          Make cover
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={saving}
              className="h-12 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-8 font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Submit for approval"}
            </Button>
            <p className="text-sm text-muted-foreground">Saved as pending until an admin approves it.</p>
          </div>
          {attempted && checklist.some((c) => !c.done) && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Please fix the highlighted fields and try again.
            </p>
          )}
        </div>

        {/* Live preview + checklist */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#0E7C99] uppercase">
              <Sparkles className="size-3.5" aria-hidden /> Live preview
            </p>
            <Card className="overflow-hidden rounded-[28px_6px_28px_28px] border-2 border-[#48CAE4]/50 py-0 shadow-xl">
              <div className="relative aspect-4/3 bg-linear-to-br from-[#CAF0F8] to-[#90E0EF]">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover.url} alt="Cover preview" className="size-full object-cover" />
                ) : (
                  <span className="grid size-full place-items-center text-[#0E7C99]/60">
                    <Camera className="size-12" aria-hidden />
                  </span>
                )}
                <span aria-hidden className="absolute top-3 left-1/2 size-3.5 -translate-x-1/2 rounded-full border-2 border-[#03161D]/40 bg-white/80" />
                {category && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#03161D]/85 px-3 py-1 text-xs font-bold text-[#48CAE4]">
                    {category}
                  </span>
                )}
              </div>
              <CardContent className="space-y-3 px-5 pb-5">
                <h3 className={cn("line-clamp-2 text-lg leading-snug font-bold", !title && "text-muted-foreground")}>
                  {title.trim() || "Your listing title"}
                </h3>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-2xl font-extrabold text-[#0E7C99]">
                    <Tag className="size-5" aria-hidden />৳{priceNumber > 0 ? priceNumber.toLocaleString("en-US") : "0"}
                  </span>
                  {conditionInfo && (
                    <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-bold">
                      <span className={cn("size-2 rounded-full", conditionInfo.dot)} aria-hidden />
                      {conditionInfo.label}
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{location.trim() || "Pickup location"}</span>
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-3xl border-2 border-[#48CAE4]/30 py-5 shadow-lg">
            <CardContent className="px-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Listing checklist</h2>
                <span className="text-sm font-bold text-[#0E7C99]">{percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Listing completion"
                className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                {checklist.map((c) => (
                  <li key={c.label} className={cn("flex items-center gap-2", c.done ? "font-medium" : "text-muted-foreground")}>
                    {c.done ? (
                      <CheckCircle2 className="size-4 shrink-0 text-[#0096C7]" aria-hidden />
                    ) : (
                      <Circle className="size-4 shrink-0" aria-hidden />
                    )}
                    {c.label}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </form>
    </div>
  );
}