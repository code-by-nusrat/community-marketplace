"use client";

import { Card, CardContent } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-[#149BB5]">ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#00252D]">Settings<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-2 text-sm text-slate-500">Platform configuration is managed through environment variables and admin modules.</p>
      </div>
      <Card className="rounded-2xl border-[#E0E9EC]"><CardContent className="space-y-3 p-6 text-sm text-slate-600">
        <p><span className="font-semibold text-[#00252D]">Auth:</span> Better Auth (Google + credentials) with role-based access.</p>
        <p><span className="font-semibold text-[#00252D]">Payments:</span> Stripe checkout when <code>STRIPE_SECRET_KEY</code> is configured; secure demo fallback otherwise.</p>
        <p><span className="font-semibold text-[#00252D]">Assistant:</span> Gemini when <code>GEMINI_API_KEY</code> is configured; catalog-grounded fallback otherwise.</p>
        <p><span className="font-semibold text-[#00252D]">Rules:</span> Sellers require admin approval before listing. Listings require admin review before appearing publicly.</p>
      </CardContent></Card>
    </div>
  );
}
