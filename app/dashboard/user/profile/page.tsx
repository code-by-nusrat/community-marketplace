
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
  ArrowUpRight,
  ImagePlus,
  Check,
  Pencil,
  Sparkles,
  RotateCcw,
} from "lucide-react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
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

  const updateField = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
    setMessage("");
  };

  const handleImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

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
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfile((prev) => ({ ...prev, image: reader.result as string }));
        setMessageTone("success");
        setMessage("");
      }
    };
    reader.readAsDataURL(file);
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

  return (
    <div className="min-h-screen px-4 py-7 md:px-8 lg:px-10">

      <div className="mx-auto max-w-6xl space-y-7">

        {/* PAGE HEADING */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
              <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
              YOUR ACCOUNT
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
              Profile & Identity<span className="text-[#45C7DF]">.</span>
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Make your marketplace identity truly yours.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#DCE8EC] bg-white px-4 py-3 text-sm font-medium text-[#24434C]">
            <ShieldCheck className="h-5 w-5 text-[#159BB5]" />
            Secure Account
          </div>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.5fr]">

          {/* LEFT IDENTITY PANEL */}
          <div className="space-y-5">

            <Card className="overflow-hidden rounded-3xl border-0 bg-[#00252D] text-white shadow-xl shadow-[#00252D]/10">

              {/* Decorative top area */}
              <div className="relative overflow-hidden px-6 pb-8 pt-7">

                <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full border-35 border-[#45C7DF]/10" />
                <div className="absolute -right-3 top-16 h-24 w-24 rounded-full bg-[#45C7DF]/10 blur-xl" />

                <div className="relative flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-widest text-[#A5EAF5]">
                    MEMBER IDENTITY
                  </span>

                  <Sparkles className="h-5 w-5 text-[#45C7DF]" />
                </div>

                <div className="relative mt-9 flex items-end justify-between">
                  <div className="relative">
                    <Avatar className="h-24 w-24 border-4 border-[#45C7DF]/40 shadow-lg">
                      <AvatarImage src={profile.image} />
                      <AvatarFallback className="bg-[#45C7DF] text-3xl font-black text-[#00252D]">
                        {profile.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#00252D] bg-[#45C7DF] text-[#00252D] transition hover:scale-110"
                    >
                      <Camera className="h-4 w-4" />
                    </button>

                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImage}
                      className="hidden"
                    />
                  </div>

                  <div className="mb-1 text-right">
                    <p className="text-[10px] font-semibold tracking-widest text-[#8DAAB1]">
                      PROFILE STATUS
                    </p>
                    <p className="mt-1 text-2xl font-black text-[#45C7DF]">
                      {completion}%
                    </p>
                  </div>
                </div>

                <div className="relative mt-5">
                  <h2 className="text-2xl font-bold tracking-tight">
                    {profile.name || "Your Name"}
                  </h2>
                  <p className="mt-1 text-sm text-[#A8C0C6]">
                    Marketplace Member
                  </p>
                </div>
              </div>

              {/* Profile progress */}
              <div className="border-t border-white/10 bg-white/[0.04] px-6 py-5">
                <div className="mb-3 flex justify-between text-xs">
                  <span className="font-semibold text-white/80">
                    Profile completion
                  </span>
                  <span className="text-[#45C7DF]">{completion}%</span>
                </div>

                <Progress
                  value={completion}
                  className="h-2 bg-white/10 [&>div]:bg-[#45C7DF]"
                />

                <p className="mt-3 text-xs leading-5 text-[#9CB4BA]">
                  Complete your details to build a more recognizable
                  marketplace identity.
                </p>
              </div>

              {/* Identity details */}
              <div className="space-y-4 px-6 py-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/10 p-2.5 text-[#45C7DF]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-widest text-[#819DA4]">
                      EMAIL ADDRESS
                    </p>
                    <p className="truncate text-sm font-medium">
                      {profile.email}
                    </p>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/10 p-2.5 text-[#45C7DF]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-[#819DA4]">
                      PHONE
                    </p>
                    <p className="text-sm font-medium">
                      {profile.phone || "Not provided yet"}
                    </p>
                  </div>
                </div>

                <Separator className="bg-white/10" />

                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/10 p-2.5 text-[#45C7DF]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-widest text-[#819DA4]">
                      LOCATION
                    </p>
                    <p className="truncate text-sm font-medium">
                      {profile.address || "Location not added"}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* IMAGE UPLOAD CARD */}
            <div className="rounded-2xl border border-[#DCE9ED] bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#E8F9FC] p-3 text-[#159BB5]">
                  <ImagePlus className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-bold text-[#00252D]">
                    Profile picture
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    JPG, PNG or WEBP · Max 5MB
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => fileRef.current?.click()}
                className="mt-5 w-full border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]"
              >
                <Camera className="mr-2 h-4 w-4" />
                Change Photo
              </Button>
            </div>
          </div>

          {/* RIGHT EDITING WORKSPACE */}
          <div className="space-y-5">

            <Card className="overflow-hidden rounded-3xl border border-[#E0E9EC] bg-white shadow-sm">

              {/* Form heading */}
              <div className="flex items-center justify-between border-b border-[#EAF0F2] px-6 py-6 md:px-8">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest text-[#159BB5]">
                    <Pencil className="h-3.5 w-3.5" />
                    EDIT DETAILS
                  </div>
                  <h2 className="text-xl font-bold text-[#00252D]">
                    Personal information
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Keep your contact information up to date.
                  </p>
                </div>

                <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F9FC] text-[#159BB5] sm:flex">
                  <UserRound className="h-6 w-6" />
                </div>
              </div>

              <CardContent className="space-y-7 p-6 md:p-8">

                {/* Name */}
                <div className="space-y-2.5">
                  <Label htmlFor="name" className="text-sm font-semibold text-[#163740]">
                    Full name
                  </Label>
                  <div className="relative">
                    <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                    <Input
                      id="name"
                      name="name"
                      value={profile.name}
                      onChange={updateField}
                      placeholder="Enter your full name"
                      className="h-12 rounded-xl border-[#DFE9EC] bg-[#FAFCFD] pl-11 focus-visible:ring-[#45C7DF]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2.5">
                  <Label htmlFor="email" className="text-sm font-semibold text-[#163740]">
                    Email address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="email"
                      value={profile.email}
                      disabled
                      className="h-12 rounded-xl border-[#E5ECEF] bg-[#F2F6F7] pl-11 text-slate-500"
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    Your registered email address cannot be edited here.
                  </p>
                </div>

                {/* Phone */}
                <div className="space-y-2.5">
                  <Label htmlFor="phone" className="text-sm font-semibold text-[#163740]">
                    Phone number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={profile.phone}
                      onChange={updateField}
                      placeholder="+880 1XXXXXXXXX"
                      className="h-12 rounded-xl border-[#DFE9EC] bg-[#FAFCFD] pl-11 focus-visible:ring-[#45C7DF]"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2.5">
                  <Label htmlFor="address" className="text-sm font-semibold text-[#163740]">
                    Delivery address
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 h-4 w-4 text-[#159BB5]" />
                    <Textarea
                      id="address"
                      name="address"
                      value={profile.address}
                      onChange={updateField}
                      placeholder="Enter your street, area, city and postal code..."
                      className="min-h-32 resize-none rounded-xl border-[#DFE9EC] bg-[#FAFCFD] pl-11 pt-4 focus-visible:ring-[#45C7DF]"
                    />
                  </div>
                  <p className="text-xs text-slate-400">
                    This address can help with marketplace deliveries.
                  </p>
                </div>

                {/* Feedback */}
                {message && (
                  <p
                    role="status"
                    className={`text-sm font-medium ${messageTone === "error" ? "text-red-600" : "text-[#087F98]"}`}
                  >
                    {message}
                  </p>
                )}

                {/* Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#EAF0F2] pt-6 sm:flex-row sm:justify-between">
                  <Button
                    variant="ghost"
                    onClick={handleReset}
                    className="h-12 rounded-xl text-slate-500 hover:bg-slate-100"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset changes
                  </Button>

                  <Button
                    onClick={() => void handleSave()}
                    disabled={saving}
                    className="h-12 rounded-xl bg-[#002F39] px-7 font-semibold text-white shadow-lg shadow-[#002F39]/10 hover:bg-[#004653] disabled:opacity-60"
                  >
                    <Check className="mr-2 h-4 w-4 text-[#45C7DF]" />
                    {saving ? "Saving..." : "Save changes"}
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* BOTTOM NOTE */}
            <div className="flex gap-3 rounded-2xl border border-[#D9EDF1] bg-[#EAF8FA] p-5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#159BB5]" />
              <div>
                <h3 className="text-sm font-bold text-[#003640]">
                  Your information stays protected
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#52747B]">
                  Your personal details are used to support your
                  marketplace experience and account management.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
