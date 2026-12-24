"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Application = {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  businessName: string;
  description: string;
  documentUrl: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  createdAt: string;
};

export default function AdminApplicationsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const role = (session?.user as { role?: string } | undefined)?.role;

  async function load() {
    const data = await apiFetch<{ applications: Application[] }>("/seller-applications");
    setApplications(data.applications);
  }

  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/login");
    if (!isPending && session?.user && role !== "admin") router.replace("/account");
  }, [isPending, session, role, router]);

  useEffect(() => {
    if (role !== "admin") return;
    let cancelled = false;
    void apiFetch<{ applications: Application[] }>("/seller-applications")
      .then((data) => {
        if (!cancelled) setApplications(data.applications);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load.");
      });
    return () => {
      cancelled = true;
    };
  }, [role]);

  async function review(id: string, decision: "approved" | "rejected") {
    const reviewNote = window.prompt(
      decision === "approved" ? "Optional approval note:" : "Rejection reason (optional):",
      "",
    );
    if (reviewNote === null) return;

    setBusyId(id);
    setError(null);
    setMessage(null);
    try {
      const data = await apiFetch<{ message: string }>(`/seller-applications/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ decision, reviewNote: reviewNote || undefined }),
      });
      setMessage(data.message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setBusyId(null);
    }
  }

  if (isPending || !session?.user || role !== "admin") {
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
        Admin
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Seller applications</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Review seller applications. Approving promotes the user to seller; rejecting keeps them as a regular user.
      </p>

      {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}

      <div className="mt-8 space-y-4">
        {applications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No applications found.</p>
        ) : (
          applications.map((app) => (
            <article key={app._id} className="rounded-2xl border border-border/80 bg-card/70 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-semibold">{app.businessName}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {app.userName} ({app.userEmail})
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize">
                  {app.status}
                </span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{app.description}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Document:{" "}
                {app.documentUrl.startsWith("data:") ? (
                  <span>Uploaded file (stored with application)</span>
                ) : (
                  <a className="underline underline-offset-4" href={app.documentUrl} target="_blank" rel="noreferrer">
                    Open document
                  </a>
                )}
              </p>
              {app.reviewNote && <p className="mt-2 text-sm text-muted-foreground">Review note: {app.reviewNote}</p>}

              {app.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => void review(app._id, "approved")}
                    className="button button--primary button--sm bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === app._id}
                    onClick={() => void review(app._id, "rejected")}
                    className="button button--outline button--sm border-border/80 disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
