"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Check, DoorOpen, ExternalLink, FileText, Loader2, Store, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { adminApi, formatDate, type SellerApplication } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type Theme = { label: string; rail: string; seg: string; text: string };

const STATUS_THEME: Record<string, Theme> = {
  pending: { label: "Pending", rail: "bg-amber-400", seg: "bg-amber-400", text: "text-amber-600" },
  approved: { label: "Approved", rail: "bg-emerald-500", seg: "bg-emerald-500", text: "text-emerald-600" },
  rejected: { label: "Rejected", rail: "bg-red-500", seg: "bg-red-500", text: "text-red-600" },
};
const DEFAULT_THEME: Theme = { label: "Other", rail: "bg-slate-300", seg: "bg-slate-300", text: "text-slate-600" };

const FILTERS = [
  { value: "", label: "All", dot: "" },
  { value: "pending", label: "Pending", dot: "bg-amber-400" },
  { value: "approved", label: "Approved", dot: "bg-emerald-500" },
  { value: "rejected", label: "Rejected", dot: "bg-red-500" },
];

const AVATAR_GRADIENTS = [
  "from-[#0E7C99] to-[#45C7DF]",
  "from-rose-500 to-orange-400",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-600 to-teal-400",
  "from-amber-500 to-yellow-400",
  "from-indigo-600 to-sky-500",
];

function avatarGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export default function AdminApprovalsPage() {
  const reduce = useReducedMotion();
  const [items, setItems] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [acting, setActing] = useState<{ id: string; decision: "approved" | "rejected" } | null>(null);

  const load = () =>
    new Promise<void>((resolve) => {
      queueMicrotask(async () => {
        // skeletons only on the first load; later updates happen in place
        try {
          const data = await adminApi.applications();
          setItems(data.applications);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Failed to load.");
        } finally {
          setLoading(false);
          resolve();
        }
      });
    });

  useEffect(() => {
    void load();
  }, []);

  const act = async (id: string, decision: "approved" | "rejected") => {
    setActing({ id, decision });
    try {
      await adminApi.reviewApplication(id, { decision });
      toast.success(`Application ${decision}.`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setActing(null);
    }
  };

  const countOf = (status: string) => items.filter((a) => a.status === status).length;
  const visible = filter ? items.filter((a) => a.status === filter) : items;
  const total = Math.max(items.length, 1);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* header */}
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

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <motion.div initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
              <DoorOpen className="size-3.5 text-amber-500" aria-hidden /> ADMIN · GATEKEEPER
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
              Seller{" "}
              <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">approvals</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600">Review seller applications and open the doors to new shops.</p>
          </motion.div>

          {/* swinging shop sign with the waiting count */}
          <motion.div
            className="relative mx-auto origin-top pt-5 md:mx-0 md:mr-6"
            animate={reduce ? undefined : { rotate: [-5, 5, -5] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <span aria-hidden className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-[#087F98]" />
            <span aria-hidden className="absolute top-1 left-1/2 h-6 w-16 -translate-x-1/2 border-x-2 border-[#087F98]/40" />
            <div className="rounded-3xl rounded-tr-none border-2 border-[#48CAE4] bg-white px-8 py-4 text-center shadow-lg shadow-[#48CAE4]/30">
              <Store className="mx-auto size-5 text-[#0096C7]" aria-hidden />
              <p className="text-5xl font-black text-[#00252D] tabular-nums">{loading ? "…" : countOf("pending")}</p>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#087F98]">WAITING FOR YOU</p>
            </div>
          </motion.div>
        </div>

        {/* decision bar */}
        <div className="relative mt-7">
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-white ring-1 ring-[#D7EEF4]">
            {(["pending", "approved", "rejected"] as const).map((key, i) => (
              <motion.div
                key={key}
                className={`h-full ${STATUS_THEME[key].seg}`}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${(countOf(key) / total) * 100}%` }}
                transition={{ duration: 0.7, delay: i * 0.1, ease: "easeOut" }}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            {(["pending", "approved", "rejected"] as const).map((key) => (
              <span key={key} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-slate-600 shadow-sm">
                <span className={`size-2.5 rounded-full ${STATUS_THEME[key].seg}`} />
                <span className={`text-lg font-black tabular-nums ${STATUS_THEME[key].text}`}>{countOf(key)}</span>
                {STATUS_THEME[key].label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* filter pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter applications">
        {FILTERS.map((option) => {
          const selected = filter === option.value;
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(option.value)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold transition hover:-translate-y-0.5 ${
                selected ? "border-transparent bg-linear-to-r from-[#0096C7] to-[#48CAE4] text-white shadow-md shadow-[#48CAE4]/40" : "border-[#D7EEF4] bg-white text-slate-600 hover:border-[#48CAE4] hover:text-[#087F98]"
              }`}
            >
              {option.dot ? <span className={`h-2 w-2 rounded-full ${option.dot}`} /> : null}
              {option.label}
            </button>
          );
        })}
      </div>

      {/* applications, shown as ID badges */}
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-60 animate-pulse rounded-3xl bg-[#EAF6F9]" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-[#B9E8F0] bg-white py-16 text-center">
          <motion.div
            className="mx-auto grid size-16 place-items-center rounded-3xl rounded-tr-none bg-linear-to-br from-[#CAF0F8] to-violet-100"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <BadgeCheck className="size-8 text-[#087F98]" aria-hidden />
          </motion.div>
          <p className="mt-4 text-sm font-bold text-[#24434C]">
            {items.length === 0 ? "No seller applications found" : "Nothing in this view"}
          </p>
          <p className="mt-1 text-xs text-slate-500">New seller requests will show up here.</p>
        </div>
      ) : (
        <motion.ul layout={!reduce} className="grid gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial>
            {visible.map((a, index) => {
              const theme = STATUS_THEME[a.status] ?? DEFAULT_THEME;
              const url = a.documentUrl ?? "";
              const isLink = /^https?:\/\//i.test(url);
              const isUpload = url.startsWith("data:");
              const applicant = a.userName || a.userEmail || `User ${a.userId.slice(-6)}`;
              const busyHere = acting?.id === a._id;

              return (
                <motion.li
                  key={a._id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: 40, rotate: index % 2 ? 2 : -2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
                  whileHover={reduce ? undefined : { y: -6 }}
                  transition={{ type: "spring", stiffness: 220, damping: 20, delay: reduce ? 0 : Math.min(index, 8) * 0.07 }}
                  className="relative flex flex-col overflow-hidden rounded-3xl border border-[#D7EEF4] bg-white p-5 shadow-sm transition-shadow hover:shadow-lg"
                >
                  <span aria-hidden className={`absolute inset-x-0 top-0 h-2 ${theme.rail}`} />
                  {/* badge slot */}
                  <span aria-hidden className="mx-auto mb-3 h-2 w-14 rounded-full bg-[#EAF6F9] ring-1 ring-[#D7EEF4]" />

                  {a.status !== "pending" ? (
                    <motion.span
                      aria-hidden
                      initial={reduce ? false : { scale: 2.6, opacity: 0, rotate: -30 }}
                      animate={{ scale: 1, opacity: 1, rotate: -12 }}
                      transition={{ type: "spring", stiffness: 260, damping: 15, delay: reduce ? 0 : 0.25 }}
                      className={`absolute top-8 right-4 rounded-lg border-4 border-double px-3 py-1 text-xs font-black tracking-[0.2em] uppercase ${
                        a.status === "approved" ? "border-emerald-500 text-emerald-600" : "border-red-400 text-red-500"
                      }`}
                    >
                      {a.status}
                    </motion.span>
                  ) : null}

                  <div className="flex items-center gap-3 pr-24">
                    <span className={`grid size-14 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br ${avatarGradient(a.userId)} text-lg font-black text-white shadow`} aria-hidden>
                      {applicant.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#00252D]">{applicant}</p>
                      {a.userName && a.userEmail ? <p className="truncate text-xs text-slate-500">{a.userEmail}</p> : null}
                      <p className="text-xs text-slate-400">Applied {formatDate(a.createdAt)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex-1 rounded-2xl bg-linear-to-br from-[#F2FBFD] to-[#FFF8EC] p-4">
                    <p className="flex items-center gap-2 font-black text-[#002F39]">
                      <Store className="size-4 shrink-0 text-[#0096C7]" aria-hidden />
                      <span className="truncate">{a.businessName}</span>
                    </p>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-5 wrap-anywhere text-slate-600">{a.description}</p>
                  </div>

                  <div className="mt-3 text-xs">
                    {isLink ? (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-[#B9E8F0] px-3 py-1.5 font-bold text-[#087F98] hover:bg-[#EAF9FC]">
                        <FileText className="size-3.5" aria-hidden /> View document <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    ) : isUpload ? (
                      <a href={url} download={`document-${a._id}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#B9E8F0] px-3 py-1.5 font-bold text-[#087F98] hover:bg-[#EAF9FC]">
                        <FileText className="size-3.5" aria-hidden /> Download document
                      </a>
                    ) : url ? (
                      <p className="truncate text-slate-500">{url}</p>
                    ) : (
                      <p className="text-slate-400">No document attached</p>
                    )}
                  </div>

                  {a.status === "pending" ? (
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-[#D7EEF4] pt-4">
                      <Button disabled={acting !== null} onClick={() => void act(a._id, "approved")} className="h-10 rounded-full bg-linear-to-r from-emerald-500 to-teal-400 font-bold text-white shadow-md hover:brightness-110">
                        {busyHere && acting?.decision === "approved" ? <Loader2 className="mr-1 size-4 animate-spin" /> : <Check className="mr-1 size-4" />}
                        Approve
                      </Button>
                      <Button variant="outline" disabled={acting !== null} onClick={() => void act(a._id, "rejected")} className="h-10 rounded-full border-red-200 bg-red-50 font-bold text-red-700 hover:bg-red-100">
                        {busyHere && acting?.decision === "rejected" ? <Loader2 className="mr-1 size-4 animate-spin" /> : <X className="mr-1 size-4" />}
                        Reject
                      </Button>
                    </div>
                  ) : null}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}