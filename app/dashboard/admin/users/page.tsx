"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence, animate, useReducedMotion } from "framer-motion";
import { Clock3, Eye, Loader2, Search, ShieldCheck, ShoppingBag, UserRound, UserX, Users, type LucideIcon } from "lucide-react";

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
  type AdminUser,
  type AdminUserDetails,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";

const primaryButton =
  "rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:brightness-110";

/* A number that counts up when it appears or changes. */
function CountUp({ value, format = String }: { value: number; format?: (n: number) => string }) {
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

/* Light page header: drifting blobs, floating price-tag icons, gradient title. */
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
      {["-top-20 -right-10 size-64 bg-[#48CAE4]/30", "-bottom-24 left-1/4 size-56 bg-pink-300/25", "top-4 left-1/2 size-40 bg-amber-300/30"].map((blob, i) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute rounded-full blur-3xl ${blob}`}
          animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 16, 0] }}
          transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {icons.slice(0, 3).map((Icon, i) => (
        <motion.span
          key={i}
          aria-hidden
          className={`pointer-events-none absolute hidden size-12 place-items-center rounded-2xl rounded-tr-none text-white shadow-lg md:grid ${FLOAT_SPOTS[i].place} ${FLOAT_SPOTS[i].color}`}
          animate={reduce ? undefined : { y: [0, -12, 0], rotate: [-8, 8, -8] }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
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
        <p className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold tracking-[0.18em] text-[#087F98] shadow-sm">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#00252D] md:text-5xl">
          {title}{" "}
          <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">{accent}</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate-600">{text}</p>
      </motion.div>
      {children ? <div className="relative mt-6">{children}</div> : null}
    </section>
  );
}

const TILE_TONES = {
  cyan: { card: "from-[#DDF6FB] to-white border-[#B9E8F0]", icon: "bg-[#0096C7]" },
  green: { card: "from-emerald-100 to-white border-emerald-200", icon: "bg-emerald-500" },
  amber: { card: "from-amber-100 to-white border-amber-200", icon: "bg-amber-500" },
  violet: { card: "from-violet-100 to-white border-violet-200", icon: "bg-violet-500" },
  red: { card: "from-red-100 to-white border-red-200", icon: "bg-red-500" },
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
      transition={{ type: "spring", stiffness: 220, damping: 16, delay: reduce ? 0 : index * 0.08 }}
      className={`relative overflow-hidden rounded-3xl border bg-linear-to-br p-4 shadow-sm ${style.card}`}
    >
      <Icon aria-hidden className="absolute -right-4 -bottom-5 size-20 -rotate-12 text-[#00252D]/5" />
      <span className={`grid size-10 place-items-center rounded-2xl rounded-tr-none text-white shadow ${style.icon}`}>
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase">{label}</p>
      <p className="text-2xl font-black text-[#00252D] tabular-nums">
        {loading ? "…" : <CountUp value={value} format={format} />}
      </p>
    </motion.div>
  );
}

const CONFIRM_TONES = {
  danger: { header: "from-red-500 to-rose-400", button: "bg-red-600 hover:bg-red-700" },
  good: { header: "from-emerald-500 to-teal-400", button: "bg-emerald-600 hover:bg-emerald-700" },
  info: { header: "from-[#0096C7] to-[#48CAE4]", button: "bg-[#0096C7] hover:bg-[#087F98]" },
  warn: { header: "from-amber-500 to-orange-400", button: "bg-amber-600 hover:bg-amber-700" },
};

/* The designed "are you sure?" card with a spinner while it works. */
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
            <div className={`relative h-24 overflow-hidden bg-linear-to-br ${style.header}`}>
              <div aria-hidden className="absolute -top-10 -right-8 size-32 rounded-full bg-white/20" />
              <div aria-hidden className="absolute -bottom-12 -left-6 size-28 rounded-full bg-white/15" />
            </div>
            <div className="px-6 pb-6">
              <span className={`relative -mt-9 mx-auto grid size-18 place-items-center rounded-2xl rounded-tr-none border-4 border-white bg-linear-to-br text-white shadow-lg ${style.header}`}>
                <Icon className="size-8" aria-hidden />
              </span>
              <h2 id="confirm-title" className="mt-4 text-xl font-extrabold text-[#00252D]">{title}</h2>
              <p id="confirm-message" className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
              {name ? (
                <div className="mt-4 rounded-2xl bg-[#F4FAFB] px-4 py-3 ring-1 ring-[#E0E9EC]">
                  <p className="truncate text-sm font-bold text-[#00252D]">{name}</p>
                  {detail ? <p className="truncate text-xs text-slate-500">{detail}</p> : null}
                </div>
              ) : null}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button autoFocus variant="outline" disabled={busy} className="h-11 rounded-xl border-[#D7E6EB]" onClick={onCancel}>
                  Cancel
                </Button>
                <Button className={`h-11 rounded-xl font-bold text-white ${style.button}`} disabled={busy} aria-busy={busy} onClick={onConfirm}>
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

const AVATAR_GRADIENTS = [
  "from-[#0E7C99] to-[#45C7DF]",
  "from-rose-500 to-orange-400",
  "from-violet-600 to-fuchsia-500",
  "from-emerald-600 to-teal-400",
  "from-amber-500 to-yellow-400",
  "from-indigo-600 to-sky-500",
];

function avatarGradient(seed?: string) {
  const value = seed || "?";
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

function initialsOf(name?: string, email?: string) {
  const source = (name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return letters.toUpperCase();
}

// Profile image set by the user (BetterAuth stores it on the user record).
function userImage(user: AdminUser) {
  const image = (user as AdminUser & { image?: string | null }).image;
  return typeof image === "string" ? image.trim() : "";
}

function isSuspended(user: AdminUser) {
  const until = user.suspendedUntil ? Date.parse(user.suspendedUntil) : Number.NaN;
  return Number.isFinite(until) && until > Date.now();
}

const ROLE_FILTERS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Users" },
  { value: "seller", label: "Sellers" },
  
] as const;

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState({ search: "", role: "", page: 1 });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<AdminUserDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [pending, setPending] = useState<{
    type: "ban" | "promote" | "suspend" | "unsuspend";
    user: AdminUser;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      new Promise<void>((resolve) => {
        queueMicrotask(async () => {
          // skeletons only on the first load; later changes update in place
          try {
            const data = await adminApi.users({
              role: query.role || undefined,
              search: query.search || undefined,
              page: String(query.page),
              limit: "20",
            });
            // the last user on a page may have just been promoted
            if (data.users.length === 0 && query.page > 1) {
              setQuery((current) => ({ ...current, page: current.page - 1 }));
              return;
            }
            setItems(data.users);
            setTotal(data.meta.total);
            setTotalPages(data.meta.totalPages);
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load users.");
          } finally {
            setLoading(false);
            resolve();
          }
        });
      }),
    [query],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const update = async (id: string, patch: Parameters<typeof adminApi.updateUser>[1], message: string) => {
    try {
      await adminApi.updateUser(id, patch);
      toast.success(message);
      setDetails(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update user.");
    }
  };

  const openDetails = async (id: string) => {
    setDetailLoading(true);
    setDetails(null);
    try {
      setDetails(await adminApi.userDetail(id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load user details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const search = () =>
    setQuery((current) => ({ ...current, search: searchInput.trim(), page: 1 }));

  const confirmPending = async () => {
    if (!pending || busy) return;
    const { type, user } = pending;
    setBusy(true);
    try {
      if (type === "promote") {
        await update(user.id, { role: "seller", sellerStatus: "approved" }, "User promoted to seller.");
      } else if (type === "suspend") {
        await update(user.id, { suspendForDays: 15 }, "Account suspended for 15 days.");
      } else if (type === "unsuspend") {
        await update(user.id, { suspendedUntil: null }, "Account suspension removed.");
      } else {
        await update(user.id, { isBanned: !user.isBanned }, user.isBanned ? "Account unbanned." : "Account blocked.");
      }
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  const dialog = !pending
    ? null
    : pending.type === "promote"
      ? {
          title: "Promote to seller?",
          message: "They will be able to create listings and sell, and will move to the Sellers page.",
          action: "Promote",
          Icon: ShieldCheck,
          tone: "good" as const,
        }
      : pending.type === "suspend"
        ? {
            title: "Suspend for 15 days?",
            message: "They can still sign in and view their dashboard, but buying, selling, listings, orders, messages, and reviews will be restricted for 15 days. Access resumes automatically.",
            action: "Suspend 15 days",
            Icon: Clock3,
            tone: "warn" as const,
          }
        : pending.type === "unsuspend"
          ? {
              title: "Remove suspension?",
              message: "Their marketplace activities will be available again immediately.",
              action: "Unsuspend",
              Icon: ShieldCheck,
              tone: "info" as const,
            }
          : pending.user.isBanned
            ? {
                title: "Unblock this account?",
                message: "Their account will be marked as active again.",
                action: "Unblock account",
                Icon: ShieldCheck,
                tone: "info" as const,
              }
            : {
                title: "Block this account?",
                message: "They will be signed out and unable to sign in. You can unblock them at any time.",
                action: "Block account",
                Icon: UserX,
                tone: "danger" as const,
              };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <AdminHero eyebrow="ADMIN · PEOPLE" title="Meet your" accent="users" text="Search all accounts, view their orders, block or suspend them for 15 days, and promote them to seller." icons={[Users, ShoppingBag, ShieldCheck]}>
        <div className="max-w-xs">
          <StatTile label={query.search ? "Matching accounts" : "Total accounts"} value={total} loading={loading} icon={UserRound} tone="cyan" />
        </div>
      </AdminHero>

      {/* search + role filter */}
      <div className="rounded-3xl border border-[#E0E9EC] bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[240px] flex-1">
            <span className="sr-only">Search name or email</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") search();
              }}
              placeholder="Search name or email, e.g. Karim or user@bechedaw.com"
              className="h-11 rounded-xl border-[#D7E6EB] bg-[#FAFCFD] pl-10 focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"
            />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by role">
            {ROLE_FILTERS.map((filter) => (
              <Button
                key={filter.label}
                size="sm"
                variant={query.role === filter.value ? "default" : "outline"}
                className={`h-10 rounded-xl text-xs font-bold ${
                  query.role === filter.value
                    ? "bg-[#002F39] text-white hover:bg-[#004653]"
                    : "border-[#D7E6EB] bg-[#FAFCFD] text-slate-600 hover:bg-[#EEF8FB]"
                }`}
                onClick={() =>
                  setQuery((current) => ({ ...current, role: filter.value, page: 1 }))
                }
              >
                {filter.label}
              </Button>
            ))}
          </div>
          <Button
            className={`h-11 px-6 ${primaryButton}`}
            onClick={search}
          >
            Search
          </Button>
        </div>
      </div>

      {detailLoading ? <p className="text-sm text-slate-500">Loading details…</p> : null}

      {details ? (
        <AdminDetailPanel
          title={details.user.name || details.user.email}
          description={`${details.user.email} · joined ${details.user.createdAt ? formatDate(details.user.createdAt) : "—"}`}
          onClose={() => setDetails(null)}
        >
          <AdminDetailGrid
            items={[
              { label: "Email", value: details.user.email },
              { label: "Seller status", value: <AdminStatusPill value={details.user.sellerStatus} /> },
              {
                label: "Access",
                value: details.user.isBanned ? (
                  <AdminStatusPill value="banned" />
                ) : isSuspended(details.user) ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <AdminStatusPill value="suspended" />
                    <span className="text-xs text-slate-500">
                      until {formatDate(details.user.suspendedUntil!)}
                    </span>
                  </span>
                ) : (
                  "Active"
                ),
              },
              { label: "Phone", value: details.user.phone },
              { label: "Address", value: details.user.address },
              { label: "Total spent", value: formatMoney(details.user.totalSpent ?? 0) },
            ]}
          />
          <AdminDetailSection title="Orders">
            {details.orders.length === 0 ? (
              <AdminEmptyState message="This user has no orders yet." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#E0E9EC]">
                <table className="w-full min-w-[620px] text-left text-xs">
                  <thead className="bg-[#F7FBFC] text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Listing</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.orders.map((order) => (
                      <tr key={order._id} className="border-t">
                        <td className="px-4 py-3 font-mono">#{order._id.slice(-8)}</td>
                        <td className="px-4 py-3">{formatDate(order.createdAt)}</td>
                        <td className="px-4 py-3">{order.listingTitle}</td>
                        <td className="px-4 py-3">{formatMoney(order.amount)}</td>
                        <td className="px-4 py-3"><AdminStatusPill value={order.paymentStatus} /></td>
                        <td className="px-4 py-3"><AdminStatusPill value={order.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminDetailSection>
          <AdminDetailSection title="Seller applications">
            {details.applications.length === 0 ? (
              <AdminEmptyState message="No seller applications submitted by this user." />
            ) : (
              <ul className="space-y-2">
                {details.applications.map((application) => (
                  <li key={application._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E0E9EC] px-4 py-3 text-sm">
                    <span className="font-semibold">{application.businessName}</span>
                    <AdminStatusPill value={application.status} />
                  </li>
                ))}
              </ul>
            )}
          </AdminDetailSection>
        </AdminDetailPanel>
      ) : null}

      {/* user list */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-[#EEF4F6]" />
          ))
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D7E6EB] bg-[#FAFCFD] px-4 py-14 text-center">
            <p className="text-sm font-semibold text-[#24434C]">No users match these filters</p>
            <p className="mt-1 text-xs text-slate-500">Try a different name or email.</p>
          </div>
        ) : (
         items
  .filter((user) => user.role !== "admin")
  .map((user, index) => {
    return (
              <motion.article
                key={user.id}
                initial={{ opacity: 0, x: -28 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.35, delay: Math.min(index, 10) * 0.05 }}
                className={`flex flex-wrap items-center gap-x-5 gap-y-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-lg md:p-5 ${
                  user.isBanned
                    ? "border-red-200 bg-red-50/40"
                    : isSuspended(user)
                      ? "border-amber-200 bg-amber-50/40"
                      : "border-[#E0E9EC] hover:border-[#B9E8F0]"
                }`}
              >
                {/* identity */}
                <div className="flex min-w-[220px] flex-1 items-center gap-3.5">
                  <span
                    className={`relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl rounded-tr-none bg-linear-to-br ${avatarGradient(user.email || user.id)} text-sm font-black text-white shadow-sm`}
                    aria-hidden
                  >
                    {initialsOf(user.name, user.email)}
                    {userImage(user) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={userImage(user)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#00252D]">{user.name || "Unnamed"}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-sky-800">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                        {user.role || "user"}
                      </span>
                      {user.sellerStatus && user.sellerStatus !== "none" ? <AdminStatusPill value={user.sellerStatus} /> : null}
                      {user.isBanned ? <AdminStatusPill value="banned" /> : null}
                      {isSuspended(user) ? (
                        <span className="inline-flex items-center gap-1.5">
                          <AdminStatusPill value="suspended" />
                          <span className="text-[11px] font-semibold text-amber-700">
                            until {formatDate(user.suspendedUntil!)}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* stats */}
                <div className="flex gap-2 text-center">
                  {[
                    { label: "Orders", value: String(user.totalOrders ?? 0), cls: "bg-sky-50 text-sky-800" },
                    { label: "Spent", value: formatMoney(user.totalSpent ?? 0), cls: "bg-emerald-50 text-emerald-800" },
                  ].map((stat) => (
                    <div key={stat.label} className={`min-w-[76px] rounded-xl px-3 py-2 ${stat.cls}`}>
                      <p className="text-sm font-extrabold tabular-nums">{stat.value}</p>
                      <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {user.role !== "seller" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      onClick={() => setPending({ type: "promote", user })}
                    >
                      <ShieldCheck className="mr-1 h-3.5 w-3.5" />Promote to seller
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="outline"
                    className={`h-9 rounded-xl ${
                      isSuspended(user)
                        ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                        : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    }`}
                    onClick={() =>
                      setPending({ type: isSuspended(user) ? "unsuspend" : "suspend", user })
                    }
                  >
                    <Clock3 className="mr-1 h-3.5 w-3.5" />
                    {isSuspended(user) ? "Unsuspend" : "Suspend 15 days"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className={`h-9 rounded-xl ${
                      user.isBanned
                        ? "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                    onClick={() => setPending({ type: "ban", user })}
                  >
                    <UserX className="mr-1 h-3.5 w-3.5" />{user.isBanned ? "Unblock" : "Block"}
                  </Button>
                  <Button
                    size="sm"
                    className={`h-9 px-4 ${primaryButton}`}
                    onClick={() => void openDetails(user.id)}
                  >
                    <Eye className="mr-1 h-3.5 w-3.5" />Details
                  </Button>
                </div>
              </motion.article>
            );
          })
        )}
      </div>

      {totalPages > 1 ? (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3">
          <Button variant="outline" className="rounded-xl" disabled={loading || query.page <= 1} onClick={() => setQuery((current) => ({ ...current, page: current.page - 1 }))}>
            Previous
          </Button>
          <span className="text-sm font-semibold text-slate-600">Page {query.page} of {totalPages}</span>
          <Button variant="outline" className="rounded-xl" disabled={loading || query.page >= totalPages} onClick={() => setQuery((current) => ({ ...current, page: current.page + 1 }))}>
            Next
          </Button>
        </nav>
      ) : null}

      <ConfirmCard
        open={Boolean(pending && dialog)}
        title={dialog?.title ?? ""}
        message={dialog?.message ?? ""}
        action={dialog?.action ?? ""}
        icon={dialog?.Icon ?? ShieldCheck}
        tone={dialog?.tone ?? "info"}
        busy={busy}
        name={pending?.user.name || "Unnamed"}
        detail={pending?.user.email}
        onConfirm={() => void confirmPending()}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}