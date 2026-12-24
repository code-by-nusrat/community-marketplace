"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Building2, Camera, Check, FileText, Mail, MapPin, Phone, ShieldCheck, Sparkles, Trash2, Upload, UserRound } from "lucide-react";

import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { dashboardApi, formatDate, type SellerApplication } from "@/lib/dashboard-api";

type SellerUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  image?: string | null;
};

type Tab = "business" | "personal";

const TABS: Array<{ id: Tab; label: string; icon: typeof Building2 }> = [
  { id: "business", label: "Business", icon: Building2 },
  { id: "personal", label: "Personal", icon: UserRound },
];

const inputClass =
  "h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD] focus-visible:border-[#45C7DF] focus-visible:ring-[#45C7DF]/40";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const AVATAR_SIZE = 256;

// Center-crops the picked file to a square and returns a small WebP data URL.
function readImageAsAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = (img.naturalHeight - side) / 2;
      const canvas = document.createElement("canvas");
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not process this image."));
        return;
      }
      ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file could not be read as an image."));
    };
    img.src = url;
  });
}

function initialsOf(name: string, email: string) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)).toUpperCase();
}

export default function SellerProfilePage() {
  const { user, isPending, isApprovedSeller } = useSellerAccess("/dashboard/seller/profile");

  if (isPending || !user) return <p className="text-sm text-slate-500">Loading your profile...</p>;
  if (!isApprovedSeller) return <p className="text-sm text-slate-500">Seller approval is required.</p>;

  return <SellerProfileWorkspace key={user.id} user={user} />;
}

function SellerProfileWorkspace({ user }: { user: SellerUser }) {
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    dashboardApi
      .myApplication()
      .then((data) => {
        setApplication(data.application);
        setBusinessName(data.application?.businessName ?? "");
        setBusinessDescription(data.application?.description ?? "");
      })
      .catch(() => setApplication(null));
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage("");
    try {
      const result = await authClient.updateUser({ name, image, phone, address });
      if (result.error) {
        setMessage(result.error.message ?? "Could not save personal info.");
        return;
      }
      if (businessName.trim() || businessDescription.trim()) {
        await dashboardApi.updateSellerProfile({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
        });
      }
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("business");
  const isSaved = message === "Profile updated.";
  const previewImage = image.trim();

  const checklist = [
    { label: "Full name", done: name.trim().length > 0, tab: "personal" as Tab },
    { label: "Profile image", done: image.trim().length > 0, tab: "personal" as Tab },
    { label: "Phone number", done: phone.trim().length > 0, tab: "personal" as Tab },
    { label: "Address", done: address.trim().length > 0, tab: "personal" as Tab },
    { label: "Business name", done: businessName.trim().length > 0, tab: "business" as Tab },
    { label: "Business description", done: businessDescription.trim().length > 0, tab: "business" as Tab },
  ];
  const doneCount = checklist.filter((item) => item.done).length;
  const percent = Math.round((doneCount / checklist.length) * 100);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError("");
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError("That image is larger than 15 MB.");
      return;
    }
    try {
      setImage(await readImageAsAvatar(file));
      setMessage("");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not use that image.");
    }
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    setTab((current) => (current === "business" ? "personal" : "business"));
  }

  return (
    <motion.div
      className="mx-auto max-w-5xl space-y-6"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handleFile(e)} className="sr-only" tabIndex={-1} aria-hidden />

      {/* hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] text-[#00252D] ring-1 ring-[#D7EEF4]">
        {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25", "top-4 left-1/2 size-40 bg-amber-300/30"].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}

        <div className="relative flex flex-wrap items-center gap-6 p-6 md:p-8">
          <div className="relative">
            <motion.div
              aria-hidden
              className="absolute -inset-2 rounded-[2rem] rounded-tr-none border-2 border-dashed border-[#48CAE4]"
              animate={reduce ? undefined : { opacity: [0.4, 1, 0.4], scale: [1, 1.04, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative size-28 overflow-hidden rounded-3xl rounded-tr-none bg-[#48CAE4] text-white ring-4 ring-white">
              <span className="absolute inset-0 grid place-items-center text-4xl font-black">{initialsOf(name, user.email ?? "")}</span>
              {previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Upload profile image"
              className="absolute -right-2 -bottom-2 grid size-9 place-items-center rounded-full bg-[#45C7DF] text-[#002F39] shadow-md transition hover:scale-110"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#087F98]">
              <Sparkles className="h-3.5 w-3.5" /> SELLER PROFILE
            </p>
            <h1 className="mt-1 truncate bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text pb-1 text-3xl font-black tracking-tight text-transparent md:text-4xl">{name || "Your name"}</h1>
            <p className="mt-0.5 flex items-center gap-2 truncate font-semibold text-[#24434C]">
              <Building2 className="h-4 w-4 shrink-0" />
              <span className="truncate">{businessName || "Your business name"}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" /> Approved seller
              </span>
              {application ? (
                <span className="rounded-full bg-white px-3 py-1 text-slate-600 shadow-sm">Applied {formatDate(application.createdAt)}</span>
              ) : null}
              {phone ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-slate-600 shadow-sm">
                  <Phone className="h-3.5 w-3.5" /> {phone}
                </span>
              ) : null}
            </div>
          </div>

          {/* completeness ring */}
          <div className="relative grid size-28 shrink-0 place-items-center" role="img" aria-label={`Profile ${percent}% complete`}>
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#D7EEF4" strokeWidth="9" />
              <motion.circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#0096C7"
                strokeWidth="9"
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: percent / 100 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            </svg>
            <div className="text-center">
              <p className="text-2xl font-black tabular-nums">{percent}%</p>
              <p className="text-[10px] font-bold tracking-wider text-[#087F98]">COMPLETE</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        {/* tabbed form */}
        <div className="overflow-hidden rounded-3xl border border-[#D9EDF1] bg-white shadow-sm">
          <div role="tablist" aria-label="Profile sections" className="grid grid-cols-2 bg-[#F4FAFC]">
            {TABS.map(({ id, label, icon: Icon }) => {
              const selected = tab === id;
              const note = id === "business" ? "Shown on your store" : "Contact details";
              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setTab(id)}
                  onKeyDown={onTabKey}
                  className={`relative flex items-center gap-3 px-5 py-4 text-left transition-colors ${selected ? "bg-white" : "hover:bg-white/60"}`}
                >
                  <span className={`grid size-10 place-items-center rounded-xl transition-colors ${selected ? "bg-linear-to-br from-[#0096C7] to-[#48CAE4] text-white" : "bg-[#E1F3F7] text-[#159BB5]"}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className={`block text-sm font-bold ${selected ? "text-[#00252D]" : "text-slate-500"}`}>{label}</span>
                    <span className="block text-xs text-slate-400">{note}</span>
                  </span>
                  {selected ? (
                    <motion.span layoutId="profile-tab-underline" className="absolute inset-x-0 bottom-0 h-1 bg-[#45C7DF]" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {tab === "business" ? (
              <motion.div
                key="business"
                id="panel-business"
                role="tabpanel"
                aria-labelledby="tab-business"
                initial={reduce ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business name</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                      <Input id="businessName" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={`${inputClass} pl-10`} />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Application status</p>
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E8F9FC] px-3.5 py-1.5 text-sm font-bold text-[#087F98]">
                      <ShieldCheck className="h-4 w-4" /> Approved
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessDescription">Business description</Label>
                  <textarea
                    id="businessDescription"
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    rows={6}
                    className="w-full rounded-xl border border-[#DFE9EC] bg-[#FAFCFD] px-3 py-2 text-sm text-[#00252D] outline-none focus:border-[#45C7DF] focus:ring-2 focus:ring-[#45C7DF]/30"
                  />
                  <p className="text-right text-xs text-slate-400">{businessDescription.trim().length} characters</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="personal"
                id="panel-personal"
                role="tabpanel"
                aria-labelledby="tab-personal"
                initial={reduce ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-dashed border-[#BFE3EA] bg-[#F4FAFC] p-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl rounded-tr-none bg-[#0A7F98] text-white ring-2 ring-[#45C7DF]/40">
                    <span className="absolute inset-0 grid place-items-center text-2xl font-black">{initialsOf(name, user.email ?? "")}</span>
                    {previewImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={previewImage} alt="Your profile" className="absolute inset-0 h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#00252D]">Profile image</p>
                    <p className="mt-0.5 text-xs text-slate-500">JPG, PNG or WebP, up to 15 MB. It is cropped to a square.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button type="button" onClick={() => fileRef.current?.click()} className="h-9 rounded-xl bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110 px-4">
                        <Upload className="mr-2 h-4 w-4" /> {previewImage ? "Change image" : "Upload image"}
                      </Button>
                      {previewImage ? (
                        <Button type="button" variant="outline" onClick={() => setImage("")} className="h-9 rounded-xl border-[#DFE9EC] px-4 text-slate-600">
                          <Trash2 className="mr-2 h-4 w-4" /> Remove
                        </Button>
                      ) : null}
                    </div>
                    {uploadError ? <p role="alert" className="mt-2 text-xs font-semibold text-red-600">{uploadError}</p> : null}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <div className="relative">
                    <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className={`${inputClass} pl-10`} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input id="email" value={user.email ?? ""} disabled className="h-11 rounded-xl border-[#E5ECEF] bg-[#F2F6F7] pl-10 text-slate-500" />
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                      <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXXXXXXXX" className={`${inputClass} pl-10`} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                      <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} className={`${inputClass} pl-10`} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-[#E3EEF1] bg-[#F4FAFC] px-6 py-4">
            <Button
              onClick={() => void handleSave()}
              disabled={saving}
              className="h-11 rounded-xl bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110 px-6 disabled:opacity-60"
            >
              <Check className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save changes"}
            </Button>
            <p className="text-xs text-slate-500">Saves both tabs.</p>
            {message ? (
              <p
                role="status"
                className={`rounded-full px-4 py-1.5 text-sm font-semibold ${isSaved ? "bg-[#E8F9FC] text-[#087F98]" : "bg-red-50 text-red-700"}`}
              >
                {message}
              </p>
            ) : null}
          </div>
        </div>

        {/* side: checklist + user preview */}
        <aside className="space-y-6 lg:sticky lg:top-6">
          <section className="rounded-3xl border border-t-4 border-[#D9EDF1] border-t-violet-400 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[#00252D]">
              <FileText className="h-4 w-4 text-[#159BB5]" /> Profile checklist
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{doneCount} of {checklist.length} done</p>
            <ul className="mt-4 space-y-1.5">
              {checklist.map((item, i) => (
                <motion.li key={item.label} initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>
                  <button
                    type="button"
                    onClick={() => setTab(item.tab)}
                    className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition-colors hover:bg-[#F4FAFC]"
                  >
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full ${item.done ? "bg-[#45C7DF] text-[#002F39]" : "border-2 border-[#C9E2E8]"}`}>
                      {item.done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                    </span>
                    <span className={item.done ? "text-slate-400 line-through" : "font-medium text-[#24434C]"}>{item.label}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </section>

          <section className="overflow-hidden rounded-3xl border border-[#D9EDF1] bg-white shadow-sm">
            <p className="bg-[#E8F9FC] px-5 py-2.5 text-[11px] font-bold tracking-[0.16em] text-[#087F98]">HOW USERS SEE YOU</p>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl rounded-tr-none bg-[#0A7F98] text-white">
                  <span className="absolute inset-0 grid place-items-center text-sm font-black">{initialsOf(name, user.email ?? "")}</span>
                  {previewImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#00252D]">{businessName || "Your business name"}</p>
                  <p className="truncate text-xs text-slate-500">by {name || "Your name"}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-600">
                {businessDescription.trim() || "Your business description will appear here."}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#087F98]">
                <MapPin className="h-3.5 w-3.5" /> {address || "No address yet"}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </motion.div>
  );
}