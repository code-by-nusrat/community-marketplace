"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  RotateCcw,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import {
  dashboardApi,
  formatDate,
  type SellerApplication,
} from "@/lib/dashboard-api";

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const sessionApproved =
    session?.user.role === "seller" && session?.user.sellerStatus === "approved";
  const approved = sessionApproved || application?.status === "approved";

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login?next=/dashboard/user/become-seller");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    dashboardApi
      .myApplication()
      .then((data) => {
        if (!cancelled) setApplication(data.application);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load your application.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  useEffect(() => {
    if (approved) {
      router.replace("/dashboard/seller");
    }
  }, [approved, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const data = await dashboardApi.submitApplication({
        businessName: businessName.trim(),
        description: description.trim(),
        documentUrl: documentUrl.trim(),
      });
      setApplication(data.application);
      setMessage("Application submitted. An admin will review it shortly.");
      setBusinessName("");
      setDescription("");
      setDocumentUrl("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending || !session?.user) {
    return <p className="text-sm text-slate-500">Loading your application...</p>;
  }

  if (approved) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        <h1 className="mt-5 text-2xl font-extrabold text-[#00252D]">You are an approved seller</h1>
        <p className="mt-2 text-sm text-slate-500">Taking you to your seller workspace...</p>
        <Button
          render={<Link href="/dashboard/seller" />}
          className="mt-6 h-11 rounded-xl bg-[#002F39] px-6 text-white hover:bg-[#004653]"
        >
          Open seller dashboard <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    );
  }

  const status = application?.status;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="h-2 w-2 rounded-full bg-[#45C7DF]" />
            SELLER APPLICATION
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Grow with Bechedaw<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Apply to list your items and reach buyers across the community.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#DCE8EC] bg-white px-4 py-3 text-sm font-medium text-[#24434C]">
          <ShieldCheck className="h-5 w-5 text-[#159BB5]" /> Admin reviewed
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden rounded-2xl border-0 bg-[#00252D] text-white shadow-xl shadow-[#00252D]/10">
            <CardContent className="space-y-5 px-6 py-7">
              <div className="grid size-12 place-items-center rounded-xl bg-[#45C7DF]/15 text-[#45C7DF]">
                <Store className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Why sell with us?</h2>
                <p className="mt-2 text-sm leading-6 text-[#A8C0C6]">
                  Reach local buyers, manage listings, and track sales from one workspace.
                </p>
              </div>
              <ul className="space-y-3 text-sm text-[#C7DBDF]">
                {["Create and manage listings", "Track orders and earnings", "Build trust with buyer reviews"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#45C7DF]" /> {item}
                    </li>
                  ),
                )}
              </ul>
            </CardContent>
          </Card>

          {loading ? (
            <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="p-6 text-sm text-slate-500">Checking your application status...</CardContent>
            </Card>
          ) : status ? (
            <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
              <CardContent className="space-y-4 p-6">
                <h3 className="text-sm font-bold text-[#00252D]">Application status</h3>

                {status === "pending" && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-amber-900">
                      <Clock3 className="h-5 w-5" /> Pending review
                    </p>
                    <p className="mt-2 text-xs leading-5 text-amber-800">
                      Submitted {formatDate(application!.createdAt)}. Our admin team will review it soon.
                    </p>
                  </div>
                )}

                {status === "rejected" && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-red-800">
                      <XCircle className="h-5 w-5" /> Not approved
                    </p>
                    <p className="mt-2 text-xs leading-5 text-red-700">
                      {application!.reviewNote || "You can update your details and apply again."}
                    </p>
                  </div>
                )}

                {status === "approved" && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                      <CheckCircle2 className="h-5 w-5" /> Approved
                    </p>
                  </div>
                )}

                <div className="border-t border-[#EAF0F2] pt-4 text-xs text-slate-500">
                  <p>
                    Business: <span className="font-semibold text-[#24434C]">{application!.businessName}</span>
                  </p>
                  <p className="mt-1">Submitted {formatDate(application!.createdAt)}</p>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <Card className="rounded-2xl border-[#E0E9EC] bg-white shadow-sm">
          <CardContent className="p-5 md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#E8F9FC] p-3 text-[#159BB5]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#00252D]">Apply now</h2>
                <p className="mt-0.5 text-xs text-slate-500">Tell us a little about your business.</p>
              </div>
            </div>

            {status === "pending" ? (
              <div className="rounded-xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-12 text-center">
                <Clock3 className="mx-auto h-8 w-8 text-[#9CC4CE]" />
                <p className="mt-3 text-sm font-medium text-[#24434C]">Application in review</p>
                <p className="mt-1 text-xs text-slate-500">
                  You can submit a new application after a decision is made.
                </p>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="businessName" className="text-sm font-semibold text-[#163740]">
                    Business name
                  </Label>
                  <Input
                    id="businessName"
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    placeholder="Your shop or business name"
                    minLength={2}
                    maxLength={120}
                    required
                    className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-semibold text-[#163740]">
                    What do you sell?
                  </Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Describe your products and how you serve buyers..."
                    minLength={10}
                    maxLength={2000}
                    required
                    className="min-h-32 resize-none rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="documentUrl" className="text-sm font-semibold text-[#163740]">
                    Supporting document URL
                  </Label>
                  <Input
                    id="documentUrl"
                    value={documentUrl}
                    onChange={(event) => setDocumentUrl(event.target.value)}
                    placeholder="https://example.com/your-document"
                    required
                    className="h-11 rounded-xl border-[#DFE9EC] bg-[#FAFCFD]"
                  />
                  <p className="text-xs text-slate-400">
                    Link to a business document, portfolio, or verification page.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[#EAF0F2] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    {status === "rejected" ? (
                      <span className="flex items-center gap-1.5">
                        <RotateCcw className="h-3.5 w-3.5" /> You can reapply with updated details.
                      </span>
                    ) : (
                      "An admin will review before approval."
                    )}
                  </p>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-11 rounded-xl bg-[#002F39] px-6 font-semibold text-white hover:bg-[#004653] disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Application"}
                    {!submitting && <ArrowRight className="ml-2 h-4 w-4" />}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
