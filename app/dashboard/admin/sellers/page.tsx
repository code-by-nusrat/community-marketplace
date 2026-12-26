
"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence, animate, useReducedMotion } from "framer-motion";
import {
  Ban,
  Check,
  Clock,
  Eye,
  PauseCircle,
  Search,
  ShieldCheck,
  Store,
  Tag,
  UserX,
  X,
  XCircle,
  Loader2,
  type LucideIcon,
} from "lucide-react";

import {
  AdminDetailGrid,
  AdminDetailPanel,
  AdminDetailSection,
  AdminEmptyState,
  AdminStatusPill,
} from "@/components/admin/detail-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  adminApi,
  formatDate,
  formatMoney,
  type AdminSellerDetails,
  type AdminUser,
  type SellerApplication,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const primaryButton =
  "rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110";

function pillClass(selected: boolean) {
  return `inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold transition hover:-translate-y-0.5 ${
    selected
      ? "border-transparent bg-linear-to-r from-[#0096C7] to-[#48CAE4] text-white shadow-md shadow-[#48CAE4]/40"
      : "border-[#D7EEF4] bg-white text-slate-600 hover:border-[#48CAE4] hover:text-[#087F98]"
  }`;
}

function CountUp({
  value,
  format = String,
}: {
  value: number;
  format?: (n: number) => string;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.1,
      ease: "easeOut",
      onUpdate: (latest) => setShown(Math.round(latest)),
    });

    return () => controls.stop();
  }, [value, reduce]);

  return <>{format(shown)}</>;
}

const FLOAT_SPOTS = [
  { place: "top-5 right-[8%]", color: "bg-[#0096C7]" },
  { place: "bottom-6 right-[22%]", color: "bg-violet-500" },
  { place: "top-1/2 right-[3%]", color: "bg-amber-500" },
];

function AdminHero({
  eyebrow,
  title,
  accent,
  text,
  icons,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  text: string;
  icons: LucideIcon[];
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-[#DDF6FB] via-white to-[#FFF2DC] p-6 ring-1 ring-[#D7EEF4] md:p-8">
      {[
        "-top-20 -right-10 size-64 bg-[#48CAE4]/30",
        "-bottom-24 left-1/4 size-56 bg-pink-300/25",
        "top-4 left-1/2 size-40 bg-amber-300/30",
      ].map((blob, i) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
          animate={
            reduce
              ? undefined
              : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }
          }
          transition={{
            duration: 12 + i * 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {icons.slice(0, 3).map((Icon, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute hidden size-12 place-items-center rounded-2xl rounded-tr-none text-white shadow-lg md:grid ${FLOAT_SPOTS[i].place} ${FLOAT_SPOTS[i].color}`}
          animate={
            reduce ? undefined : { y: [0, -12, 0], rotate: [-8, 8, -8] }
          }
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Icon className="size-5" />
        </motion.span>
      ))}

      <motion.div
        className="relative md:pr-56"
        initial={reduce ? false : { opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">
          {eyebrow}
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
          {title}{" "}
          <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">
            {accent}
          </span>
        </h1>

        <p className="mt-2 max-w-xl text-sm text-slate-600">{text}</p>
      </motion.div>

      {children ? <div className="relative mt-6">{children}</div> : null}
    </section>
  );
}

const TILE_TONES = {
  cyan: {
    card: "from-[#DDF6FB] to-white border-[#B9E8F0]",
    icon: "bg-[#0096C7]",
  },
  green: {
    card: "from-emerald-100 to-white border-emerald-200",
    icon: "bg-emerald-500",
  },
  amber: {
    card: "from-amber-100 to-white border-amber-200",
    icon: "bg-amber-500",
  },
  violet: {
    card: "from-violet-100 to-white border-violet-200",
    icon: "bg-violet-500",
  },
  red: {
    card: "from-red-100 to-white border-red-200",
    icon: "bg-red-500",
  },
};

function StatTile({
  label,
  value,
  format,
  icon: Icon,
  tone,
  loading,
  index = 0,
}: {
  label: string;
  value: number;
  format?: (n: number) => string;
  icon: LucideIcon;
  tone: keyof typeof TILE_TONES;
  loading?: boolean;
  index?: number;
}) {
  const reduce = useReducedMotion();
  const style = TILE_TONES[tone];

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={{
        type: "spring",
        stiffness: 220,
        damping: 16,
        delay: reduce ? 0 : index * 0.08,
      }}
      className={`relative overflow-hidden rounded-3xl border bg-linear-to-br p-4 shadow-sm ${style.card}`}
    >
      <Icon
        aria-hidden
        className="absolute -right-4 -bottom-5 size-20 -rotate-12 text-[#00252D]/5"
      />

      <span
        className={`grid size-10 place-items-center rounded-2xl rounded-tr-none text-white shadow ${style.icon}`}
      >
        <Icon className="size-5" aria-hidden />
      </span>

      <p className="mt-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
        {label}
      </p>

      <p className="text-2xl font-black text-[#00252D] tabular-nums">
        {loading ? "…" : <CountUp value={value} format={format} />}
      </p>
    </motion.div>
  );
}

const CONFIRM_TONES = {
  danger: {
    header: "from-red-500 to-rose-400",
    button: "bg-red-600 hover:bg-red-700",
  },
  good: {
    header: "from-emerald-500 to-teal-400",
    button: "bg-emerald-600 hover:bg-emerald-700",
  },
  info: {
    header: "from-[#0096C7] to-[#48CAE4]",
    button: "bg-[#0096C7] hover:bg-[#087F98]",
  },
  warn: {
    header: "from-amber-500 to-orange-400",
    button: "bg-amber-600 hover:bg-amber-700",
  },
};

function ConfirmCard({
  open,
  title,
  message,
  action,
  icon: Icon,
  tone,
  busy,
  name,
  detail,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  action: string;
  icon: LucideIcon;
  tone: keyof typeof CONFIRM_TONES;
  busy: boolean;
  name?: string;
  detail?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const style = CONFIRM_TONES[tone];

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-[#00252D]/40 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!busy) onCancel();
          }}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            className="w-full max-w-sm overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className={`relative h-24 overflow-hidden bg-linear-to-br ${style.header}`}
            >
              <div
                aria-hidden
                className="absolute -top-10 -right-8 size-32 rounded-full bg-white/20"
              />
              <div
                aria-hidden
                className="absolute -bottom-12 -left-6 size-28 rounded-full bg-white/15"
              />
            </div>

            <div className="px-6 pb-6">
              <span
                className={`relative -mt-9 mx-auto grid size-18 place-items-center rounded-2xl rounded-tr-none border-4 border-white bg-linear-to-br text-white shadow-lg ${style.header}`}
              >
                <Icon className="size-8" aria-hidden />
              </span>

              <h2
                id="confirm-title"
                className="mt-4 text-xl font-extrabold text-[#00252D]"
              >
                {title}
              </h2>

              <p
                id="confirm-message"
                className="mt-2 text-sm leading-6 text-slate-500"
              >
                {message}
              </p>

              {name ? (
                <div className="mt-4 rounded-2xl bg-[#F4FAFB] px-4 py-3 ring-1 ring-[#E0E9EC]">
                  <p className="truncate text-sm font-bold text-[#00252D]">
                    {name}
                  </p>
                  {detail ? (
                    <p className="truncate text-xs text-slate-500">
                      {detail}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button
                  autoFocus
                  variant="outline"
                  disabled={busy}
                  className="h-11 rounded-xl border-[#D7E6EB]"
                  onClick={onCancel}
                >
                  Cancel
                </Button>

                <Button
                  className={`h-11 rounded-xl font-bold text-white ${style.button}`}
                  disabled={busy}
                  aria-busy={busy}
                  onClick={onConfirm}
                >
                  {busy ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                      Please wait…
                    </>
                  ) : (
                    action
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

type SellerStatus = "none" | "pending" | "approved" | "rejected";

const STATUS_THEME: Record<
  string,
  { tile: string; bar: string; label: string }
> = {
  pending: {
    tile: "from-amber-500 to-orange-400",
    bar: "bg-amber-400",
    label: "Pending",
  },
  approved: {
    tile: "from-emerald-600 to-teal-400",
    bar: "bg-emerald-500",
    label: "Approved",
  },
  rejected: {
    tile: "from-red-600 to-rose-400",
    bar: "bg-red-500",
    label: "Rejected",
  },
};

const STATUS_FILTERS = [
  { value: "", label: "All sellers" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
];

const APP_FILTERS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

const AVATAR_GRADIENTS = [
  "from-[#0E7C99] to-[#45C7DF]",
  "from-rose-500 to-orange-400",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-600 to-teal-400",
  "from-amber-500 to-yellow-400",
  "from-indigo-600 to-sky-500",
];

function avatarGradient(seed?: string) {
  let hash = 0;
  const value = seed || "?";

  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }

  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function initialsOf(name?: string, fallback?: string) {
  const source = (name || fallback || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);

  const letters =
    parts.length > 1
      ? parts[0][0] + parts[1][0]
      : source.slice(0, 2);

  return letters.toUpperCase();
}

function isSuspended(seller: AdminUser) {
  if (!seller.suspendedUntil) return false;

  const expiry = new Date(seller.suspendedUntil).getTime();

  return Number.isFinite(expiry) && expiry > Date.now();
}

function Pills({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => {
        const selected = value === option.value;

        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={pillClass(selected)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default function AdminSellersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [searchInput, setSearchInput] = useState("");
  const [status, setStatus] = useState("");
  const [appStatus, setAppStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<AdminSellerDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [banTarget, setBanTarget] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          try {
            const [sellerData, applicationData] = await Promise.all([
              adminApi.sellers({
                search: searchInput.trim() || undefined,
                status: status || undefined,
                limit: "100",
              }),
              adminApi.applications({
                status: appStatus || undefined,
              }),
            ]);

            setItems(sellerData.sellers);
            setApplications(applicationData.applications);
          } catch (error) {
            toast.error(
              error instanceof Error
                ? error.message
                : "Failed to load sellers.",
            );
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [searchInput, status, appStatus],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // Change seller application status only.
  const setSellerStatus = async (
    id: string,
    sellerStatus: SellerStatus,
  ) => {
    try {
      await adminApi.updateUser(id, {
        role: "seller",
        sellerStatus,
      });

      toast.success(`Seller status set to ${sellerStatus}.`);
      setDetails(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update seller.",
      );
    }
  };

  // Suspend an approved seller for exactly 15 days.
 // Suspend an approved seller for exactly 15 days.
const suspendSeller = async (seller: AdminUser) => {
  if (
    busy ||
    seller.role !== "seller" ||
    seller.sellerStatus !== "approved" ||
    seller.isBanned ||
    isSuspended(seller)
  ) {
    return;
  }

  setBusy(true);

  try {
    await adminApi.updateUser(seller.id, {
      suspendForDays: 15,
    });

    toast.success("Seller suspended for 15 days.");
    setDetails(null);
    await load();
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : "Failed to suspend seller.",
    );
  } finally {
    setBusy(false);
  }
};
  // Clear suspension immediately.
  const unsuspendSeller = async (seller: AdminUser) => {
    if (busy) return;

    setBusy(true);

    try {
      await adminApi.updateUser(seller.id, {
        suspendedUntil: null,
      });

      toast.success(`${seller.name || "Seller"} suspension removed.`);
      setDetails(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to unsuspend seller.",
      );
    } finally {
      setBusy(false);
    }
  };

  // Ban and unban are separate from temporary suspension.
  const toggleBan = async (seller: AdminUser) => {
    try {
      await adminApi.updateUser(seller.id, {
        isBanned: !seller.isBanned,
      });

      toast.success(
        seller.isBanned ? "Seller unbanned." : "Seller banned.",
      );

      setDetails(null);
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update seller.",
      );
    }
  };

  const confirmBan = async () => {
    if (!banTarget || busy) return;

    setBusy(true);

    try {
      await toggleBan(banTarget);
    } finally {
      setBusy(false);
      setBanTarget(null);
    }
  };

  const review = async (
    application: SellerApplication,
    decision: "approved" | "rejected",
  ) => {
    try {
      await adminApi.reviewApplication(application._id, {
        decision,
        reviewNote: notes[application._id]?.trim() || undefined,
      });

      toast.success(`Application ${decision}.`);

      setNotes((current) => ({
        ...current,
        [application._id]: "",
      }));

      await load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to review application.",
      );
    }
  };

  const openDetails = async (id: string) => {
    setDetailLoading(true);
    setDetails(null);

    try {
      setDetails(await adminApi.sellerDetail(id));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load seller details.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const countOf = (value: string) =>
    items.filter(
      (seller) => (seller.sellerStatus ?? "none") === value,
    ).length;

  const suspendedCount = items.filter(isSuspended).length;
  const bannedCount = items.filter((seller) => seller.isBanned).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <AdminHero
        eyebrow="ADMIN · MARKETPLACE SELLERS"
        title="Your"
        accent="storefronts"
        text="Filter seller accounts, review applications, and inspect listings and sales."
        icons={[Store, Tag, ShieldCheck]}
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <StatTile
            index={0}
            label="Pending"
            value={countOf("pending")}
            loading={loading}
            icon={Clock}
            tone="amber"
          />

          <StatTile
            index={1}
            label="Approved"
            value={countOf("approved")}
            loading={loading}
            icon={ShieldCheck}
            tone="green"
          />

          <StatTile
            index={2}
            label="Rejected"
            value={countOf("rejected")}
            loading={loading}
            icon={XCircle}
            tone="red"
          />

          <StatTile
            index={3}
            label="Suspended"
            value={suspendedCount}
            loading={loading}
            icon={PauseCircle}
            tone="violet"
          />

          <StatTile
            index={4}
            label="Banned"
            value={bannedCount}
            loading={loading}
            icon={Ban}
            tone="cyan"
          />
        </div>
      </AdminHero>

      {/* Search and seller status filters */}
      <div className="space-y-4 rounded-3xl border border-[#E0E9EC] bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[240px] flex-1">
            <span className="sr-only">Search seller</span>

            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />

            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name, email, or business"
              className="h-11 rounded-xl border-[#D7E6EB] bg-[#FAFCFD] pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
            />
          </label>

          <Button
            className={`h-11 px-6 ${primaryButton}`}
            onClick={() => void load()}
          >
            Search
          </Button>
        </div>

        <Pills
          options={STATUS_FILTERS}
          value={status}
          onChange={setStatus}
          label="Filter by seller status"
        />
      </div>

      {/* Seller applications */}
      <section className="overflow-hidden rounded-3xl border border-[#E0E9EC] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D7EEF4] bg-linear-to-r from-[#DDF6FB] via-white to-[#FFF2DC] p-5 md:px-6">
          <div>
            <h2 className="text-lg font-black text-[#00252D]">
              Seller applications
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Approve or reject pending applications. A note is optional.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter applications"
          >
            {APP_FILTERS.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={appStatus === option.value}
                onClick={() => setAppStatus(option.value)}
                className={pillClass(appStatus === option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 p-4 md:p-5">
          {loading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl bg-[#EEF4F6]"
              />
            ))
          ) : applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-10 text-center">
              <p className="text-sm font-semibold text-[#24434C]">
                No applications in this view
              </p>

              <p className="mt-1 text-xs text-slate-500">
                New seller requests will show up here.
              </p>
            </div>
          ) : (
            applications.map((application) => {
              const theme =
                STATUS_THEME[application.status] ?? STATUS_THEME.pending;

              return (
                <article
                  key={application._id}
                  className="relative flex flex-wrap items-center gap-x-6 gap-y-4 overflow-hidden rounded-2xl border border-[#E0E9EC] bg-[#FAFCFD] p-4 pl-6"
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-1.5 ${theme.bar}`}
                  />

                  <div className="min-w-[220px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-[#00252D]">
                        {application.businessName}
                      </p>

                      <AdminStatusPill value={application.status} />
                    </div>

                    <p className="mt-1 line-clamp-2 max-w-md text-xs leading-5 text-slate-500">
                      {application.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl rounded-tr-none bg-linear-to-br ${avatarGradient(application.userEmail || application._id)} text-xs font-black text-white`}
                      aria-hidden
                    >
                      {initialsOf(
                        application.userName,
                        application.userEmail,
                      )}
                    </span>

                    <div className="min-w-0 text-xs text-slate-600">
                      <p className="font-semibold text-[#24434C]">
                        {application.userName || "Applicant"}
                      </p>

                      <p className="max-w-[200px] truncate">
                        {application.userEmail}
                      </p>

                      <p className="text-slate-400">
                        Applied {formatDate(application.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-[220px]">
                    {application.status === "pending" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          value={notes[application._id] ?? ""}
                          onChange={(event) =>
                            setNotes((current) => ({
                              ...current,
                              [application._id]: event.target.value,
                            }))
                          }
                          placeholder="Optional note"
                          className="h-9 w-40 rounded-xl text-xs"
                        />

                        <Button
                          size="sm"
                          className="h-9 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                          onClick={() =>
                            void review(application, "approved")
                          }
                        >
                          <Check className="mr-1 h-3.5 w-3.5" />
                          Approve
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9 rounded-xl border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                          onClick={() =>
                            void review(application, "rejected")
                          }
                        >
                          <X className="mr-1 h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <p className="rounded-xl bg-white px-3 py-2 text-xs text-slate-500 ring-1 ring-[#E0E9EC]">
                        {application.reviewNote || "Reviewed"}
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {detailLoading ? (
        <p className="text-sm text-slate-500">
          Loading seller details…
        </p>
      ) : null}

      {/* Seller details */}
      {details ? (
        <AdminDetailPanel
          title={details.user.name || details.user.email}
          description={details.user.businessName || "Seller account"}
          onClose={() => setDetails(null)}
        >
          <AdminDetailGrid
            items={[
              { label: "Email", value: details.user.email },
              {
                label: "Seller status",
                value: (
                  <AdminStatusPill value={details.user.sellerStatus} />
                ),
              },
              {
                label: "Access",
                value: details.user.isBanned ? (
                  <AdminStatusPill value="banned" />
                ) : (
                  "Active"
                ),
              },
              {
                label: "Suspension",
                value: isSuspended(details.user)
                  ?  `Until ${formatDate(details.user.suspendedUntil ?? "")}`
                  : "Not suspended",
              },
              { label: "Phone", value: details.user.phone },
              { label: "Address", value: details.user.address },
              {
                label: "Business description",
                value: details.user.businessDescription,
              },
              {
                label: "Application",
                value: details.application ? (
                  <AdminStatusPill value={details.application.status} />
                ) : (
                  "None"
                ),
              },
              { label: "Listings", value: details.listings.length },
              { label: "Sales", value: details.sales.length },
            ]}
          />

          <AdminDetailSection title="Listings">
            {details.listings.length === 0 ? (
              <AdminEmptyState message="This seller has no listings." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E0E9EC]">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-[#F7FBFC] text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Created</th>
                    </tr>
                  </thead>

                  <tbody>
                    {details.listings.map((listing) => (
                      <tr key={listing._id} className="border-t">
                        <td className="px-4 py-3">{listing.title}</td>
                        <td className="px-4 py-3">
                          {formatMoney(listing.price)}
                        </td>
                        <td className="px-4 py-3">
                          <AdminStatusPill value={listing.status} />
                        </td>
                        <td className="px-4 py-3">
                          {formatDate(listing.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminDetailSection>

          <AdminDetailSection title="Sales">
            {details.sales.length === 0 ? (
              <AdminEmptyState message="This seller has no sales yet." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E0E9EC]">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-[#F7FBFC] text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {details.sales.map((sale) => (
                      <tr key={sale._id} className="border-t">
                        <td className="px-4 py-3 font-mono">
                          #{sale._id.slice(-8)}
                        </td>
                        <td className="px-4 py-3">
                          {sale.buyerName || sale.buyerId.slice(0, 8)}
                        </td>
                        <td className="px-4 py-3">
                          {formatMoney(sale.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <AdminStatusPill value={sale.paymentStatus} />
                        </td>
                        <td className="px-4 py-3">
                          <AdminStatusPill value={sale.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminDetailSection>
        </AdminDetailPanel>
      ) : null}

      {/* Seller list */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-[#EEF4F6]"
            />
          ))
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-14 text-center">
            <p className="text-sm font-semibold text-[#24434C]">
              No sellers match these filters
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try a different name, email, business or status.
            </p>
          </div>
        ) : (
          items.map((seller, index) => {
            const theme =
              STATUS_THEME[seller.sellerStatus ?? ""] ?? {
                bar: "bg-slate-300",
                tile: "",
                label: "",
              };

            const suspended = isSuspended(seller);

            return (
              <motion.article
                key={seller.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index, 10) * 0.05,
                }}
                className={`relative flex flex-wrap items-center gap-x-5 gap-y-4 overflow-hidden rounded-2xl border p-4 pt-6 pl-6 shadow-sm transition hover:shadow-lg md:p-5 md:pt-7 md:pl-7 ${
                  seller.isBanned
                    ? "border-red-200 bg-red-50/40"
                    : suspended
                      ? "border-orange-200 bg-orange-50/30"
                      : "border-[#E0E9EC] bg-white hover:border-[#B9E8F0]"
                }`}
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-2.5 bg-[repeating-linear-gradient(90deg,#48CAE4_0_22px,#DDF6FB_22px_44px)]"
                />

                <span
                  aria-hidden
                  className={`absolute inset-y-0 left-0 w-1.5 ${
                    seller.isBanned
                      ? "bg-red-500"
                      : suspended
                        ? "bg-orange-500"
                        : theme.bar
                  }`}
                />

                {/* Seller identity */}
                <div className="flex min-w-[240px] flex-1 items-center gap-3.5">
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-linear-to-br ${avatarGradient(seller.email || seller.id)} text-sm font-black text-white shadow-sm`}
                    aria-hidden
                  >
                    {initialsOf(seller.name, seller.email)}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#00252D]">
                      {seller.name || "Unnamed"}
                    </p>

                    <p className="truncate text-xs text-slate-500">
                      {seller.email}
                    </p>

                    <p className="mt-1 truncate text-xs font-semibold text-[#087F98]">
                      {seller.businessName || "No business name"}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <AdminStatusPill value={seller.sellerStatus} />

                      {suspended ? (
                        <AdminStatusPill value="suspended" />
                      ) : null}

                      {seller.isBanned ? (
                        <AdminStatusPill value="banned" />
                      ) : null}
                    </div>

                    {suspended && seller.suspendedUntil ? (
                      <p className="mt-1 text-[11px] font-semibold text-orange-700">
                        Suspended until {formatDate(seller.suspendedUntil)}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Seller stats */}
                <div className="flex gap-2 text-center">
                  <div className="min-w-[76px] rounded-xl bg-amber-50 px-3 py-2 text-amber-800">
                    <p className="text-sm font-extrabold tabular-nums">
                      {seller.totalListings ?? 0}
                    </p>

                    <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">
                      Listings
                    </p>
                  </div>

                  <div className="min-w-[76px] rounded-xl bg-emerald-50 px-3 py-2 text-emerald-800">
                    <p className="text-sm font-extrabold tabular-nums">
                      {seller.totalOrders ?? 0}
                    </p>

                    <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">
                      Sales
                    </p>
                  </div>
                </div>

                {/* Seller actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={seller.sellerStatus ?? "none"}
                    aria-label={`Seller status for ${seller.name || seller.email}`}
                    onChange={(event) =>
                      void setSellerStatus(
                        seller.id,
                        event.target.value as SellerStatus,
                      )
                    }
                    className="h-9 rounded-xl border border-[#D7E6EB] bg-white px-2.5 text-xs font-semibold text-[#24434C]"
                  >
                    <option value="none">none</option>
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                  </select>

                  {seller.sellerStatus === "approved" && !suspended ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || seller.isBanned}
                      className="h-9 rounded-xl border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
                      onClick={() => void suspendSeller(seller)}
                    >
                      <PauseCircle className="mr-1 h-3.5 w-3.5" />
                      Suspend 15 days
                    </Button>
                  ) : null}

                  {suspended ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      className="h-9 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      onClick={() => void unsuspendSeller(seller)}
                    >
                      <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                      Unsuspend
                    </Button>
                  ) : null}

                  <Button
                    size="sm"
                    variant="outline"
                    className={`h-9 rounded-xl ${
                      seller.isBanned
                        ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                    onClick={() => setBanTarget(seller)}
                  >
                    <UserX className="mr-1 h-3.5 w-3.5" />
                    {seller.isBanned ? "Unban" : "Ban"}
                  </Button>

                  <Button
                    size="sm"
                    className={`h-9 px-4 ${primaryButton}`}
                    onClick={() => void openDetails(seller.id)}
                  >
                    <Eye className="mr-1 h-3.5 w-3.5" />
                    Details
                  </Button>
                </div>
              </motion.article>
            );
          })
        )}
      </div>

      {/* Ban / unban confirmation */}
      <ConfirmCard
        open={Boolean(banTarget)}
        title={banTarget?.isBanned ? "Unban this seller?" : "Ban this seller?"}
        message={
          banTarget?.isBanned
            ? "Their account will be allowed to log in again."
            : "Their account will be blocked from logging in. You can unban them at any time."
        }
        action={banTarget?.isBanned ? "Unban seller" : "Ban seller"}
        icon={banTarget?.isBanned ? ShieldCheck : UserX}
        tone={banTarget?.isBanned ? "info" : "danger"}
        busy={busy}
        name={banTarget?.name || "Unnamed"}
        detail={banTarget?.email}
        onConfirm={() => void confirmBan()}
        onCancel={() => setBanTarget(null)}
      />
    </div>
  );
}
