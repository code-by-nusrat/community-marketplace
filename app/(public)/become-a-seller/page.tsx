"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { CheckCircle2, FileUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const steps = [
  { title: "Apply", text: "Send your business details and NID." },
  { title: "Review", text: "An admin checks your application." },
  { title: "Start selling", text: "Once approved, you can create listings." },
];

const inputClass =
  "h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40";
const invalidClass = "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-300/50";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

type MyApplication = {
  status: "pending" | "approved" | "rejected";
  businessName: string;
  description: string;
  reviewNote?: string;
};

type Field = "businessName" | "description" | "document";
type FieldErrors = Partial<Record<Field, string>>;

const statusStyle: Record<MyApplication["status"], string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected document."));
    reader.readAsDataURL(file);
  });
}

function validateBusinessName(value: string) {
  const v = value.trim();
  if (!v) return "Business name is required.";
  if (v.length < 2) return "Business name must be at least 2 characters.";
  return undefined;
}

function validateDescription(value: string) {
  const v = value.trim();
  if (!v) return "Please describe what you plan to sell.";
  if (v.length < 10) return "Description must be at least 10 characters.";
  return undefined;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-red-600">
      {message}
    </p>
  );
}

export default function BecomeASellerPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [documentDataUrl, setDocumentDataUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [existing, setExisting] = useState<MyApplication | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function setFieldError(field: Field, message?: string) {
    setFieldErrors((prev) => ({ ...prev, [field]: message }));
  }

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    async function loadMine() {
      if (!session?.user) return;
      try {
        const data = await apiFetch<{ application: MyApplication | null }>("/seller-applications/me");
        setExisting(data.application ?? null);
      } catch {
        // No existing application or API unavailable; the form can still be shown.
      }
    }
    void loadMine();
  }, [session?.user]);

  async function handleDocumentChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      setDocumentDataUrl("");
      setDocumentName("");
      setFieldError("document", "Please upload your NID or a document.");
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setDocumentDataUrl("");
      setDocumentName("");
      setFieldError("document", "Document must be a JPG, PNG, WebP image, or PDF.");
      event.target.value = "";
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setDocumentDataUrl("");
      setDocumentName("");
      setFieldError("document", "Document must be 3 MB or smaller.");
      event.target.value = "";
      return;
    }
    try {
      setDocumentDataUrl(await readFileAsDataUrl(file));
      setDocumentName(file.name);
      setFieldError("document", undefined);
    } catch (err) {
      setDocumentDataUrl("");
      setDocumentName("");
      setFieldError("document", err instanceof Error ? err.message : "Could not read the selected document.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const errors: FieldErrors = {
      businessName: validateBusinessName(businessName),
      description: validateDescription(description),
      document: documentDataUrl ? undefined : (fieldErrors.document ?? "Please upload your NID or a document."),
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) {
      setError("Please fix the highlighted fields and try again.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch<{ application: MyApplication; message: string }>(
        "/seller-applications",
        {
          method: "POST",
          body: JSON.stringify({
            businessName: businessName.trim(),
            description: description.trim(),
            documentUrl: documentDataUrl,
          }),
        },
      );
      setExisting(data.application);
      setSuccess(data.message || "Seller application submitted. An admin will review it.");
      setBusinessName("");
      setDescription("");
      setDocumentDataUrl("");
      setDocumentName("");
      setFieldErrors({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit the application.");
    } finally {
      setLoading(false);
    }
  }

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & { role?: string; sellerStatus?: string })
    | undefined;
  const showForm = !!user && user.role !== "admin" && user.sellerStatus !== "approved";

  return (
    <main>
      <header className="bg-[#03161D] px-5 pt-16 pb-28 text-center text-white">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          Become a <span className="text-[#48CAE4]">Seller</span>
        </h1>
        <p className="mt-3 text-white/70">Open your shop on Bechedaw.com.</p>
      </header>

      <div className="mx-auto -mt-16 grid max-w-5xl grid-cols-1 gap-6 px-5 pb-16 lg:grid-cols-[1fr_1.5fr]">
        <ol className="h-fit space-y-6 rounded-3xl border bg-background p-7 shadow-xl">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] font-bold text-[#03161D]">
                {i + 1}
              </span>
              <div>
                <h2 className="font-bold">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="min-w-0 space-y-6">
          {isPending || !session?.user ? (
            <div className="h-96 animate-pulse rounded-3xl border bg-background shadow-xl" aria-hidden />
          ) : (
            <>
              {user?.role === "seller" && user.sellerStatus === "approved" && (
                <div className="flex items-start gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-800 shadow-xl">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
                  Your seller account is approved. Seller listing tools will be available in the next phase.
                </div>
              )}

              {existing && (
                <div className="rounded-3xl border bg-background p-6 shadow-xl">
                  <p className="text-sm font-bold">Current application</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold">{existing.businessName}</span>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-bold capitalize",
                        statusStyle[existing.status],
                      )}
                    >
                      {existing.status}
                    </span>
                  </div>
                  {existing.reviewNote && (
                    <p className="mt-3 text-sm text-muted-foreground">Note: {existing.reviewNote}</p>
                  )}
                </div>
              )}

              {showForm && (
                <form
                  className="min-w-0 space-y-5 rounded-3xl border bg-background p-7 shadow-xl"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business name</Label>
                    <Input
                      id="businessName"
                      name="businessName"
                      placeholder="Your shop name"
                      className={cn(inputClass, fieldErrors.businessName && invalidClass)}
                      value={businessName}
                      aria-invalid={!!fieldErrors.businessName}
                      aria-describedby={fieldErrors.businessName ? "businessName-error" : undefined}
                      onChange={(e) => {
                        setBusinessName(e.target.value);
                        if (fieldErrors.businessName)
                          setFieldError("businessName", validateBusinessName(e.target.value));
                      }}
                      onBlur={() => setFieldError("businessName", validateBusinessName(businessName))}
                    />
                    <FieldError id="businessName-error" message={fieldErrors.businessName} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="What will you sell?"
                      className={cn(
                        "min-h-32 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40",
                        fieldErrors.description && invalidClass,
                      )}
                      value={description}
                      aria-invalid={!!fieldErrors.description}
                      aria-describedby={fieldErrors.description ? "description-error" : undefined}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        if (fieldErrors.description)
                          setFieldError("description", validateDescription(e.target.value));
                      }}
                      onBlur={() => setFieldError("description", validateDescription(description))}
                    />
                    <FieldError id="description-error" message={fieldErrors.description} />
                  </div>

                  <div className="space-y-2">
                    <label
                      className={cn(
                        "block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors hover:border-[#48CAE4] hover:bg-[#48CAE4]/10",
                        documentName && "border-[#48CAE4] bg-[#48CAE4]/10",
                        fieldErrors.document && "border-red-400",
                      )}
                    >
                      <FileUp className="mx-auto size-8 text-[#0E7C99]" aria-hidden />
                      <span className="mt-3 block text-sm font-bold">Upload NID or document</span>
                      <span className="block text-xs text-muted-foreground">
                        {documentName ? `Selected: ${documentName}` : "JPG, PNG, WebP or PDF. Max 3 MB."}
                      </span>
                      <input
                        type="file"
                        name="document"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        aria-invalid={!!fieldErrors.document}
                        aria-describedby={fieldErrors.document ? "document-error" : undefined}
                        className="mt-4 block w-full min-w-0 text-sm"
                        onChange={handleDocumentChange}
                      />
                    </label>
                    <FieldError id="document-error" message={fieldErrors.document} />
                  </div>

                  {error && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}
                  {success && (
                    <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                      {success}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110 disabled:opacity-60"
                  >
                    {loading ? "Submitting..." : "Submit application"}
                  </Button>
                </form>
              )}

              <p className="text-sm text-muted-foreground">
                <Link href="/account" className="font-medium text-foreground underline underline-offset-4">
                  Back to account
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}