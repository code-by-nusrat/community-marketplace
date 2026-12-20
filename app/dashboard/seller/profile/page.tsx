"use client";

import { useEffect, useState } from "react";
import { Building2, Check, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";

import { useSellerAccess } from "@/components/dashboard/seller-access";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dashboardApi
      .myApplication()
      .then((data) => setApplication(data.application))
      .catch(() => setApplication(null));
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage("");
    try {
      const result = await authClient.updateUser({ name, image, phone, address });
      setMessage(result.error ? (result.error.message ?? "Could not save.") : "Profile updated.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
          <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
          SELLER PROFILE
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
          Business & identity<span className="text-[#45C7DF]">.</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500">Keep your seller information current for buyers.</p>
      </div>

      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-center gap-3 border-b border-[#EAF0F2] pb-5">
            <div className="grid size-12 place-items-center rounded-xl bg-[#E8F9FC] text-[#159BB5]">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#00252D]">Business information</h2>
              <p className="text-xs text-slate-500">From your approved seller application</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Business name</p>
              <p className="mt-1 font-bold text-[#00252D]">{application?.businessName ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Application status</p>
              <p className="mt-1 flex items-center gap-1.5 font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4" /> Approved
              </p>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description</p>
            <p className="mt-1 text-sm leading-6 text-[#24434C]">{application?.description ?? "No description provided."}</p>
          </div>
          {application && (
            <p className="text-xs text-slate-400">Applied {formatDate(application.createdAt)}</p>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-center gap-3 border-b border-[#EAF0F2] pb-5">
            <div className="grid size-12 place-items-center rounded-xl bg-[#E8F9FC] text-[#159BB5]">
              <UserRound className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#00252D]">Personal information</h2>
              <p className="text-xs text-slate-500">Contact details shown to buyers</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="image">Profile image URL</Label>
            <Input id="image" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={user.email ?? ""} disabled className="h-11 rounded-xl border-[#E5ECEF] bg-[#F2F6F7] pl-10 text-slate-500" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159BB5]" />
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXXXXXXXX" className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD] pl-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]" />
          </div>

          {message && <p role="status" className="text-sm font-medium text-[#087F98]">{message}</p>}

          <Button onClick={() => void handleSave()} disabled={saving} className="h-11 rounded-xl bg-[#002F39] px-6 text-white hover:bg-[#004653] disabled:opacity-60">
            <Check className="mr-2 h-4 w-4 text-[#45C7DF]" /> {saving ? "Saving..." : "Save changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
