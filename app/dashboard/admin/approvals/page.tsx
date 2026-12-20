"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ExternalLink, FileText, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { adminApi, formatDate, type SellerApplication } from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

type Theme = { label: string; rail: string; seg: string; text: string; chip: string; hover: string };

const STATUS_THEME: Record<string, Theme> = {
  pending: { label: "Pending", rail: "bg-amber-400", seg: "bg-amber-400", text: "text-amber-600", chip: "bg-amber-100 text-amber-800", hover: "hover:from-amber-50" },
  approved: { label: "Approved", rail: "bg-emerald-500", seg: "bg-emerald-500", text: "text-emerald-600", chip: "bg-emerald-100 text-emerald-800", hover: "hover:from-emerald-50" },
  rejected: { label: "Rejected", rail: "bg-red-500", seg: "bg-red-500", text: "text-red-600", chip: "bg-red-100 text-red-800", hover: "hover:from-red-50" },
};
const DEFAULT_THEME: Theme = { label: "Other", rail: "bg-slate-300", seg: "bg-slate-300", text: "text-slate-600", chip: "bg-slate-100 text-slate-700", hover: "hover:from-slate-50" };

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

  const load = () =>
    new Promise<void>((resolve) => {
      queueMicrotask(async () => {
        setLoading(true);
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
    try {
      await adminApi.reviewApplication(id, { decision });
      toast.success(`Application ${decision}.`);
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed.");
    }
  };

  const countOf = (status: string) => items.filter((a) => a.status === status).length;
  const visible = filter ? items.filter((a) => a.status === filter) : items;
  const total = Math.max(items.length, 1);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* header */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#149BB5]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#45C7DF] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#45C7DF]" />
            </span>
            ADMIN · GATEKEEPER
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#00252D] md:text-4xl">
            Seller approvals<span className="text-[#45C7DF]">.</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">Review seller applications and approve or reject them.</p>
        </div>
        <div className="text-right">
          <p className="bg-linear-to-r from-amber-500 via-rose-500 to-violet-500 bg-clip-text text-6xl font-black tracking-tight text-transparent tabular-nums md:text-7xl">
            {loading ? "…" : countOf("pending")}
          </p>
          <p className="text-xs font-bold tracking-[0.2em] text-slate-500">WAITING FOR YOU</p>
        </div>
      </motion.div>

      {/* decision bar */}
      <div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#EEF4F6]">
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
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {(["pending", "approved", "rejected"] as const).map((key) => (
            <span key={key} className="inline-flex items-center gap-2 text-slate-600">
              <span className={`h-2.5 w-2.5 rounded-full ${STATUS_THEME[key].seg}`} />
              <span className={`text-lg font-black tabular-nums ${STATUS_THEME[key].text}`}>{countOf(key)}</span>
              {STATUS_THEME[key].label}
            </span>
          ))}
        </div>
      </div>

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
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                selected ? "border-[#002F39] bg-[#002F39] text-white shadow-sm" : "border-[#D7E6EB] bg-white text-slate-600 hover:border-[#45C7DF] hover:text-[#087F98]"
              }`}
            >
              {option.dot ? <span className={`h-2 w-2 rounded-full ${option.dot}`} /> : null}
              {option.label}
            </button>
          );
        })}
      </div>

      {/* applications */}
      {loading ? (
        <div className="space-y-px" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 animate-pulse bg-[#EEF4F6]/70" />)}
        </div>
      ) : visible.length === 0 ? (
        <div className="border-y border-dashed border-[#D7E6EB] py-16 text-center">
          <p className="text-sm font-semibold text-[#24434C]">
            {items.length === 0 ? "No seller applications found" : "Nothing in this view"}
          </p>
          <p className="mt-1 text-xs text-slate-500">New seller requests will show up here.</p>
        </div>
      ) : (
        <ol className="border-t border-[#E0E9EC]">
          <AnimatePresence mode="popLayout" initial>
            {visible.map((a, index) => {
              const theme = STATUS_THEME[a.status] ?? DEFAULT_THEME;
              const isLink = /^https?:\/\//i.test(a.documentUrl ?? "");
              return (
                <motion.li
                  key={a._id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, x: -28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: 60 }}
                  transition={{ duration: 0.4, delay: Math.min(index, 10) * 0.045, ease: "easeOut" }}
                  className={`group relative grid items-center gap-x-6 gap-y-3 border-b border-[#E0E9EC] bg-linear-to-r from-transparent to-transparent py-5 pr-2 pl-6 transition-colors duration-300 ${theme.hover} lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto_auto]`}
                >
                  <motion.span
                    aria-hidden
                    style={{ originY: 0 }}
                    initial={reduce ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.5, delay: Math.min(index, 10) * 0.045 + 0.1 }}
                    className={`absolute inset-y-3 left-0 w-1.5 rounded-full ${theme.rail}`}
                  />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-base font-bold text-[#00252D] transition-transform duration-300 group-hover:translate-x-1">{a.businessName}</p>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${theme.chip}`}>{theme.label === "Other" ? a.status : theme.label}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-5 text-slate-500">{a.description}</p>
                  </div>

                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid size-11 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br ${avatarGradient(a.userId)} text-xs font-black text-white`} aria-hidden>
                      {a.userId.slice(-2).toUpperCase()}
                    </span>
                    <div className="min-w-0 text-xs">
                      <p className="font-mono font-semibold text-[#24434C]">{a.userId.slice(0, 10)}...</p>
                      {a.documentUrl ? (
                        isLink ? (
                          <a href={a.documentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-[220px] items-center gap-1 truncate font-semibold text-[#087F98] hover:underline">
                            <FileText className="h-3 w-3 shrink-0" />
                            <span className="truncate">View document</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <p className="max-w-[220px] truncate text-slate-500">{a.documentUrl}</p>
                        )
                      ) : null}
                      <p className="text-slate-400">Applied {formatDate(a.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    {a.status === "pending" ? (
                      <>
                        <Button size="sm" onClick={() => void act(a._id, "approved")} className="h-9 rounded-full bg-emerald-600 px-4 text-white hover:bg-emerald-700">
                          <Check className="mr-1 h-3.5 w-3.5" />Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => void act(a._id, "rejected")} className="h-9 rounded-full border-red-200 bg-red-50 px-4 text-red-700 hover:bg-red-100">
                          <X className="mr-1 h-3.5 w-3.5" />Reject
                        </Button>
                      </>
                    ) : (
                      <span className="rounded-full bg-[#F3F7F8] px-3 py-1.5 text-xs font-semibold text-slate-500">Reviewed</span>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}
    </div>
  );
}