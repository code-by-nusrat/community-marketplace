
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  RotateCcw,
  PackagePlus,
  ShieldCheck,
  Star,
  Store,
  TrendingUp,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import {
  dashboardApi,
  formatDate,
  type SellerApplication,
} from "@/lib/dashboard-api";

const BENEFITS = [
  {
    icon: PackagePlus,
    text: "Create and manage listings",
    color: "#08A6C8",
    soft: "#E7F8FB",
  },
  {
    icon: TrendingUp,
    text: "Track orders and earnings",
    color: "#8176E8",
    soft: "#F0EEFF",
  },
  {
    icon: Star,
    text: "Build trust with user reviews",
    color: "#D94DB5",
    soft: "#FCEEF8",
  },
];

const STEPS = [
  { title: "Apply", color: "#08A6C8" },
  { title: "Admin review", color: "#8176E8" },
  { title: "Start selling", color: "#42C4DC" },
];

const fieldClass =
  "rounded-2xl border-2 border-[#D7EEF3] bg-[#F8FCFE] focus-visible:border-[#42C4DC]";

export default function BecomeSellerPage() {
  const router = useRouter();
  const still = Boolean(useReducedMotion());
  const { data: session, isPending } = authClient.useSession();

  const [application, setApplication] =
    useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const sessionApproved =
    session?.user.role === "seller" &&
    session?.user.sellerStatus === "approved";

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
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your application."
          );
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
      setMessage(
        "Application submitted. An admin will review it shortly."
      );

      setBusinessName("");
      setDescription("");
      setDocumentUrl("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending || !session?.user) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="h-44 animate-pulse rounded-4xl bg-[#E7F8FB]" />
        <p className="text-sm text-slate-500">
          Loading your application...
        </p>
      </div>
    );
  }

  if (approved) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center">
        <motion.div
          initial={still ? false : { scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 12,
          }}
          className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-linear-to-br from-[#08A6C8] to-[#42C4DC] text-white shadow-xl"
        >
          <CheckCircle2 className="h-12 w-12" />
        </motion.div>

        <h1 className="mt-6 text-3xl font-black text-[#002A35]">
          You are an approved seller
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Taking you to your seller workspace...
        </p>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/seller" />}
          className="mt-6 h-11 rounded-full bg-linear-to-r from-[#08A6C8] to-[#42C4DC] px-6 font-bold text-white hover:brightness-110"
        >
          Open seller dashboard
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    );
  }

  const status = application?.status;
  const currentStep =
    status === "pending" ? 1 : status === "approved" ? 2 : 0;

  const rise = (delay: number) => ({
    initial: still ? false : ({ opacity: 0, y: 28 } as const),
    animate: { opacity: 1, y: 0 },
    transition: {
      type: "spring" as const,
      stiffness: 130,
      damping: 16,
      delay,
    },
  });

  return (
    <div className="relative mx-auto max-w-5xl space-y-6">
      {/* Banner */}
      <motion.div
        {...rise(0)}
        className="relative overflow-hidden rounded-4xl rounded-tr-none bg-linear-to-br from-[#08A6C8] via-[#8176E8] to-[#D94DB5] p-7 text-white shadow-xl shadow-[#8176E8]/20 md:p-10"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-3 rounded-3xl rounded-tr-none border-2 border-dashed border-white/30"
        />

        {[
          "-top-16 -left-10 bg-[#F7CC55]/45",
          "-right-10 -bottom-20 bg-[#42C4DC]/45",
        ].map((blob, index) => (
          <motion.span
            key={blob}
            aria-hidden
            className={`pointer-events-none absolute h-56 w-56 rounded-full blur-3xl ${blob}`}
            animate={
              still
                ? undefined
                : {
                    x: [0, 60, 0],
                    y: [0, 30, 0],
                    scale: [1, 1.2, 1],
                  }
            }
            transition={{
              duration: 8 + index * 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#D94DB5]">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#D94DB5]" />
              SELLER APPLICATION
            </p>

            <h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">
              Grow with Bechedaw
              <span className="text-[#F7CC55]">.</span>
            </h1>

            <p className="mt-3 text-sm text-white/90">
              Apply to list your items and reach users across the community.
            </p>

            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold ring-1 ring-white/25">
              <ShieldCheck className="h-4 w-4" />
              Admin reviewed
            </p>
          </div>

          {/* Shop sign swinging */}
          <motion.div
            aria-hidden
            className="hidden origin-top flex-col items-center sm:flex"
            animate={still ? undefined : { rotate: [-8, 8, -8] }}
            transition={{
              duration: 3.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span className="h-8 w-0.5 bg-white/70" />

            <span className="flex flex-col items-center gap-2 rounded-3xl rounded-tr-none bg-white px-8 py-5 text-[#08A6C8] shadow-2xl">
              <Store className="h-12 w-12" />

              <span className="text-sm font-black tracking-[0.2em] text-[#002A35]">
                OPEN SOON
              </span>
            </span>
          </motion.div>
        </div>
      </motion.div>

      {/* Progress steps */}
      <ol className="grid grid-cols-3 gap-3">
        {STEPS.map((step, index) => {
          const reached = index <= currentStep;

          return (
            <motion.li
              key={step.title}
              {...rise(0.1 + index * 0.1)}
              aria-current={
                index === currentStep ? "step" : undefined
              }
              className="flex flex-col items-center gap-2 rounded-3xl bg-white p-4 text-center shadow-md"
            >
              <motion.span
                className="grid h-10 w-10 place-items-center rounded-full text-sm font-black"
                style={
                  reached
                    ? {
                        backgroundColor: step.color,
                        color: "#fff",
                      }
                    : {
                        backgroundColor: "#E7F8FB",
                        color: "#7B8D93",
                      }
                }
                animate={
                  still || index !== currentStep
                    ? undefined
                    : { scale: [1, 1.18, 1] }
                }
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                }}
              >
                {index + 1}
              </motion.span>

              <span className="text-xs font-bold text-[#002A35] sm:text-sm">
                {step.title}
              </span>

              <span className="h-1.5 w-full overflow-hidden rounded-full bg-[#E7F8FB]">
                <motion.span
                  className="block h-full rounded-full"
                  style={{ backgroundColor: step.color }}
                  initial={still ? false : { width: "0%" }}
                  animate={{
                    width: reached ? "100%" : "0%",
                  }}
                  transition={{
                    duration: 0.8,
                    delay: 0.3 + index * 0.2,
                  }}
                />
              </span>
            </motion.li>
          );
        })}
      </ol>

      {/* Error message */}
      {error && (
        <motion.div
          role="alert"
          initial={still ? false : { x: -16 }}
          animate={{ x: 0 }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 10,
          }}
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </motion.div>
      )}

      {/* Success message */}
      {message && (
        <motion.div
          role="status"
          {...rise(0)}
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {message}
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* Left column */}
        <div className="space-y-5">
          {/* Benefits */}
          <motion.div
            {...rise(0.2)}
            className="rounded-3xl rounded-tr-none bg-white p-6 shadow-xl shadow-[#08A6C8]/5"
          >
            <h2 className="text-xl font-black text-[#002A35]">
              Why sell with us?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Reach local users, manage listings, and track sales from one workspace.
            </p>

            <ul className="mt-5 space-y-3">
              {BENEFITS.map(
                ({ icon: Icon, text, color, soft }, index) => (
                  <motion.li
                    key={text}
                    {...rise(0.35 + index * 0.12)}
                    whileHover={still ? undefined : { x: 6 }}
                    className="flex items-center gap-3 rounded-2xl p-3 text-sm font-bold text-[#002A35]"
                    style={{ backgroundColor: soft }}
                  >
                    <motion.span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl rounded-tr-none text-white"
                      style={{ backgroundColor: color }}
                      animate={
                        still
                          ? undefined
                          : { rotate: [0, -10, 10, 0] }
                      }
                      transition={{
                        duration: 1.4,
                        delay: index * 0.5,
                        repeat: Infinity,
                        repeatDelay: 2,
                      }}
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                    </motion.span>

                    {text}
                  </motion.li>
                )
              )}
            </ul>
          </motion.div>

          {/* Application status */}
          {loading ? (
            <div className="rounded-3xl bg-white p-6 text-sm text-slate-500 shadow-md">
              Checking your application status...
            </div>
          ) : status ? (
            <motion.div
              {...rise(0.3)}
              className="space-y-4 rounded-3xl bg-white p-6 shadow-md"
            >
              <h3 className="text-sm font-black text-[#002A35]">
                Application status
              </h3>

              {status === "pending" && (
                <div className="rounded-2xl bg-[#FFF9E9] p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-[#9A7415]">
                    <motion.span
                      aria-hidden
                      animate={still ? undefined : { rotate: 360 }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Clock3 className="h-5 w-5" />
                    </motion.span>
                    Pending review
                  </p>

                  <p className="mt-2 text-xs leading-5 text-[#9A7415]">
                    Submitted {formatDate(application!.createdAt)}.
                    Our admin team will review it soon.
                  </p>
                </div>
              )}

              {status === "rejected" && (
                <div className="rounded-2xl bg-rose-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-rose-800">
                    <XCircle className="h-5 w-5" />
                    Not approved
                  </p>

                  <p className="mt-2 text-xs leading-5 text-rose-700">
                    {application!.reviewNote ||
                      "You can update your details and apply again."}
                  </p>
                </div>
              )}

              {status === "approved" && (
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    Approved
                  </p>
                </div>
              )}

              <div className="border-t border-dashed border-[#D7EEF3] pt-4 text-xs text-slate-500">
                <p>
                  Business:{" "}
                  <span className="font-semibold wrap-anywhere text-[#24434C]">
                    {application!.businessName}
                  </span>
                </p>

                <p className="mt-1">
                  Submitted {formatDate(application!.createdAt)}
                </p>
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Right column - Application form */}
        <motion.div
          {...rise(0.3)}
          className="h-fit rounded-3xl bg-linear-to-br from-[#08A6C8] via-[#8176E8] to-[#D94DB5] p-1.5 shadow-xl shadow-[#8176E8]/15"
        >
          <div className="rounded-[1.25rem] bg-white p-5 md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <motion.div
                className="rounded-2xl rounded-tr-none bg-[#E7F8FB] p-3 text-[#08A6C8]"
                animate={still ? undefined : { y: [0, -5, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <FileText className="h-5 w-5" />
              </motion.div>

              <div>
                <h2 className="text-lg font-black text-[#002A35]">
                  Apply now
                </h2>

                <p className="mt-0.5 text-xs text-slate-500">
                  Tell us a little about your business.
                </p>
              </div>
            </div>

            {status === "pending" ? (
              <div className="rounded-2xl border-2 border-dashed border-[#F7E7B5] bg-[#FFFBEE] px-4 py-12 text-center">
                <motion.div
                  className="mx-auto w-fit text-[#8176E8]"
                  animate={
                    still
                      ? undefined
                      : { rotate: [0, 180, 180, 360] }
                  }
                  transition={{
                    duration: 3,
                    times: [0, 0.3, 0.7, 1],
                    repeat: Infinity,
                  }}
                >
                  <Clock3 className="h-10 w-10" />
                </motion.div>

                <p className="mt-3 text-sm font-bold text-[#002A35]">
                  Application in review
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  You can submit a new application after a decision is made.
                </p>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label
                    htmlFor="businessName"
                    className="text-sm font-semibold text-[#002A35]"
                  >
                    Business name
                  </Label>

                  <Input
                    id="businessName"
                    value={businessName}
                    onChange={(event) =>
                      setBusinessName(event.target.value)
                    }
                    placeholder="Your shop or business name"
                    minLength={2}
                    maxLength={120}
                    required
                    className={`h-12 ${fieldClass}`}
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="description"
                    className="text-sm font-semibold text-[#002A35]"
                  >
                    What do you sell?
                  </Label>

                  <Textarea
                    id="description"
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    placeholder="Describe your products and how you serve users..."
                    minLength={10}
                    maxLength={2000}
                    required
                    className={`min-h-32 resize-none ${fieldClass}`}
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="documentUrl"
                    className="text-sm font-semibold text-[#002A35]"
                  >
                    Supporting document URL
                  </Label>

                  <Input
                    id="documentUrl"
                    value={documentUrl}
                    onChange={(event) =>
                      setDocumentUrl(event.target.value)
                    }
                    placeholder="https://example.com/your-document"
                    required
                    className={`h-12 ${fieldClass}`}
                  />

                  <p className="text-xs text-slate-400">
                    Link to a business document, portfolio, or verification page.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-dashed border-[#D7EEF3] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">
                    {status === "rejected" ? (
                      <span className="flex items-center gap-1.5">
                        <RotateCcw className="h-3.5 w-3.5" />
                        You can reapply with updated details.
                      </span>
                    ) : (
                      "An admin will review before approval."
                    )}
                  </p>

                  <motion.div
                    whileHover={
                      still ? undefined : { scale: 1.04 }
                    }
                    whileTap={{ scale: 0.96 }}
                  >
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-12 w-full rounded-full bg-linear-to-r from-[#08A6C8] via-[#8176E8] to-[#D94DB5] px-6 font-bold text-white shadow-lg shadow-[#8176E8]/20 hover:brightness-110 disabled:opacity-50"
                    >
                      {submitting
                        ? "Submitting..."
                        : "Submit Application"}

                      {!submitting && (
                        <ArrowRight className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </motion.div>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
