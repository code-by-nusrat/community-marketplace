"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useEffect, ChangeEvent } from "react";
import {
  Camera,
  UserRound,
  Phone,
  MapPin,
  Mail,
  ShieldCheck,
  ImagePlus,
  Check,
  Pencil,
  Sparkles,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient, useSession } from "@/lib/auth-client";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  image: string;
};

type ProfileUser = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  image?: string | null;
};

// Center-crops the picked file to a 256px square so the saved data stays small.
function readImageAsAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not process this image."));
        return;
      }
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file could not be read as an image."));
    };
    img.src = url;
  });
}

function profileFromUser(user: ProfileUser): ProfileForm {
  return {
    name: user.name ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    address: user.address ?? "",
    image: user.image ?? "",
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?next=/dashboard/user/profile");
    }
  }, [isPending, session, router]);

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading your profile...</p>;
  }

  return <ProfileWorkspace key={session.user.id} user={session.user} />;
}

function ProfileWorkspace({ user }: { user: ProfileUser }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const initial = profileFromUser(user);

  const [profile, setProfile] = useState<ProfileForm>(initial);
  const [savedProfile, setSavedProfile] = useState<ProfileForm>(initial);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "error">("success");
  const [saving, setSaving] = useState(false);
  const reduce = useReducedMotion();

  const updateField = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
    setMessage("");
  };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessageTone("error");
      setMessage("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessageTone("error");
      setMessage("Image must be smaller than 5MB.");
      return;
    }

    // Better Auth stores the image as a URL string, so keep a data URL here.
    readImageAsAvatar(file)
      .then((image) => {
        setProfile((prev) => ({ ...prev, image }));
        setMessageTone("success");
        setMessage("");
      })
      .catch((err) => {
        setMessageTone("error");
        setMessage(err instanceof Error ? err.message : "Could not use that image.");
      });
  };

  const completion = [
    profile.name,
    profile.phone,
    profile.address,
    profile.image,
  ].filter(Boolean).length * 25;

  const handleSave = async () => {
    if (!profile.name.trim()) {
      setMessageTone("error");
      setMessage("Please enter your full name.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const result = await authClient.updateUser({
        name: profile.name.trim(),
        image: profile.image,
        phone: profile.phone,
        address: profile.address,
      });

      if (result.error) {
        setMessageTone("error");
        setMessage(result.error.message ?? "Could not save your profile.");
        return;
      }

      setSavedProfile(profile);
      setMessageTone("success");
      setMessage("Your profile has been updated.");
    } catch (err) {
      setMessageTone("error");
      setMessage(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setProfile(savedProfile);
    setMessageTone("success");
    setMessage("");
  };

  const checks = [
    { label: "Name", done: Boolean(profile.name), icon: UserRound },
    { label: "Phone", done: Boolean(profile.phone), icon: Phone },
    { label: "Address", done: Boolean(profile.address), icon: MapPin },
    { label: "Photo", done: Boolean(profile.image), icon: ImagePlus },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />

      {/* HEADER */}
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 ring-1 ring-[#D7EEF4] md:p-8">
        {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25", "top-4 left-1/2 size-40 bg-amber-300/30"].map((blob, i) => (
          <motion.div
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
            animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
            transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <motion.div className="relative" initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
            <Sparkles className="size-3.5 text-amber-500" aria-hidden /> YOUR ACCOUNT
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
            Profile &amp;{" "}
            <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">identity</span>
          </h1>
          <p className="mt-2 text-sm text-slate-600">Make your marketplace identity truly yours.</p>
        </motion.div>

        {/* what is filled in */}
        <ul className="relative mt-6 flex flex-wrap gap-3" aria-label={`Profile ${completion}% complete`}>
          {checks.map(({ label, done, icon: Icon }, i) => (
            <motion.li
              key={label}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold ${
                done ? "border-transparent bg-white text-[#00252D] shadow-sm" : "border-dashed border-[#B9E8F0] text-slate-400"
              }`}
            >
              <span className={`grid size-6 place-items-center rounded-full ${done ? "bg-emerald-500 text-white" : "bg-white"}`}>
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <Icon className="size-3.5" aria-hidden />}
              </span>
              {label}
              <span className="sr-only">{done ? "added" : "missing"}</span>
            </motion.li>
          ))}
        </ul>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.5fr]">
        {/* ID CARD, hanging from a lanyard */}
        <div className="lg:sticky lg:top-6">
          <motion.div
            className="origin-top"
            animate={reduce ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <div aria-hidden className="mx-auto h-8 w-10 border-x-4 border-[#48CAE4]" />
            <div className="relative overflow-hidden rounded-3xl border border-[#B9E8F0] bg-white text-center shadow-xl shadow-[#48CAE4]/20">
              <div className="relative h-28 bg-linear-to-br from-[#48CAE4] via-[#90E0EF] to-violet-200">
                <span aria-hidden className="absolute top-3 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-full bg-white/80" />
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 w-16 -skew-x-12 bg-white/30 blur-md"
                  animate={reduce ? undefined : { left: ["-30%", "130%"] }}
                  transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2.5 }}
                />
              </div>

              <div className="px-6 pb-6">
                <div className="relative mx-auto -mt-14 size-28">
                  <svg viewBox="0 0 100 100" aria-hidden className="absolute -inset-1.5 size-[calc(100%+0.75rem)] -rotate-90">
                    <circle cx="50" cy="50" r="47" fill="none" stroke="#E6F4F8" strokeWidth="5" />
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="47"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="5"
                      strokeLinecap="round"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: completion / 100 }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="relative grid size-28 place-items-center overflow-hidden rounded-full bg-[#DDF6FB] text-4xl font-black text-[#087F98] ring-4 ring-white">
                    {profile.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={profile.image} alt="Your profile" className="size-full object-cover" />
                    ) : (
                      profile.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Change photo"
                    onClick={() => fileRef.current?.click()}
                    className="absolute -right-1 bottom-0 grid size-9 place-items-center rounded-full bg-[#0096C7] text-white shadow-md ring-2 ring-white transition hover:scale-110"
                  >
                    <Camera className="size-4" />
                  </button>
                </div>

                <h2 className="mt-4 truncate text-2xl font-black text-[#00252D]">{profile.name || "Your Name"}</h2>
                <p className="mt-1 inline-flex rounded-full bg-[#EAF9FC] px-3 py-1 text-[11px] font-bold tracking-widest text-[#087F98] uppercase">
                  Marketplace member · {completion}%
                </p>

                <dl className="mt-5 space-y-3 border-t border-dashed border-[#D7EEF4] pt-5 text-left">
                  {[
                    { label: "Email", value: profile.email, icon: Mail },
                    { label: "Phone", value: profile.phone || "Not provided yet", icon: Phone },
                    { label: "Location", value: profile.address || "Location not added", icon: MapPin },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-[#DDF6FB] text-[#087F98]">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</dt>
                        <dd className="truncate text-sm font-semibold text-[#00252D]">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>

                {/* barcode */}
                <div aria-hidden className="mt-5 h-8 bg-[repeating-linear-gradient(90deg,#00252D_0_2px,transparent_2px_5px,#00252D_5px_6px,transparent_6px_10px)] opacity-20" />
                <p className="mt-2 text-xs text-slate-400">JPG, PNG or WEBP · Max 5MB</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* FORM */}
        <div className="space-y-5">
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="relative overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white p-6 shadow-sm md:p-8"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-[#48CAE4] via-violet-400 to-amber-300" />
            <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#159BB5]">
              <Pencil className="h-3.5 w-3.5" aria-hidden /> EDIT DETAILS
            </p>
            <h2 className="mt-2 text-xl font-black text-[#00252D]">Personal information</h2>
            <p className="mt-1 text-sm text-slate-500">Keep your contact information up to date.</p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold text-[#163740]">Full name</Label>
                <div className="relative">
                  <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                  <Input id="name" name="name" value={profile.name} onChange={updateField} placeholder="Enter your full name" className="h-12 rounded-xl border-[#D7EEF4] bg-[#FAFDFE] pl-11 focus-visible:ring-[#45C7DF]" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-semibold text-[#163740]">Phone number</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                  <Input id="phone" name="phone" type="tel" value={profile.phone} onChange={updateField} placeholder="+880 1XXXXXXXXX" className="h-12 rounded-xl border-[#D7EEF4] bg-[#FAFDFE] pl-11 focus-visible:ring-[#45C7DF]" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="email" className="text-sm font-semibold text-[#163740]">Email address</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input id="email" value={profile.email} disabled className="h-12 rounded-xl border-[#E5ECEF] bg-[#F2F6F7] pl-11 text-slate-500" />
                </div>
                <p className="text-xs text-slate-400">Your registered email address cannot be edited here.</p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address" className="text-sm font-semibold text-[#163740]">Delivery address</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 h-4 w-4 text-[#159BB5]" />
                  <Textarea id="address" name="address" value={profile.address} onChange={updateField} placeholder="Enter your street, area, city and postal code..." className="min-h-32 resize-none rounded-xl border-[#D7EEF4] bg-[#FAFDFE] pl-11 pt-4 focus-visible:ring-[#45C7DF]" />
                </div>
                <p className="text-xs text-slate-400">This address can help with marketplace deliveries.</p>
              </div>
            </div>

            {message && (
              <motion.p
                key={message}
                role="status"
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`mt-5 rounded-2xl px-4 py-3 text-sm font-bold ${messageTone === "error" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"}`}
              >
                {message}
              </motion.p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#EAF0F2] pt-6 sm:flex-row sm:justify-between">
              <Button variant="ghost" onClick={handleReset} className="h-12 rounded-full text-slate-500 hover:bg-slate-100">
                <RotateCcw className="mr-2 h-4 w-4" /> Reset changes
              </Button>
              <Button
                onClick={() => void handleSave()}
                disabled={saving}
                className="h-12 rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-8 font-bold text-white shadow-lg shadow-[#48CAE4]/40 hover:brightness-110 disabled:opacity-60"
              >
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </motion.section>

          <div className="flex gap-3 rounded-2xl border border-[#D9EDF1] bg-[#EAF8FA] p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#159BB5]" />
            <div>
              <h3 className="text-sm font-bold text-[#003640]">Your information stays protected</h3>
              <p className="mt-1 text-xs leading-5 text-[#52747B]">Your personal details are used to support your marketplace experience and account management.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}