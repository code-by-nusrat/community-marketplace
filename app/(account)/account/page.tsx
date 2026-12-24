"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Book,
  BookOpen,
  Camera,
  Coffee,
  CookingPot,
  Headphones,
  Laptop,
  Library,
  Mail,
  ShieldCheck,
  Smartphone,
  Store,
  Utensils,
  Watch,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import {
  emailApi,
  notificationsApi,
  type EmailCategory,
  type EmailPreferences,
  type Notification,
} from "@/lib/dashboard-api";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

type NotificationItem = Notification;

// Same floating icons as the sign in page: gadgets and utensils left, books and more right
const floaters = [
  { icon: Smartphone, spot: "top-[6%] left-[4%]", move: "float", time: "7s" },
  { icon: Utensils, spot: "top-[21%] left-[13%]", move: "swing", time: "5s" },
  { icon: Headphones, spot: "top-[39%] left-[3%]", move: "float", time: "9s" },
  { icon: CookingPot, spot: "top-[56%] left-[12%]", move: "swing", time: "6s" },
  { icon: Laptop, spot: "top-[72%] left-[4%]", move: "float", time: "8s" },
  { icon: Watch, spot: "top-[87%] left-[13%]", move: "swing", time: "7s" },
  { icon: BookOpen, spot: "top-[6%] right-[12%]", move: "swing", time: "6s" },
  { icon: Camera, spot: "top-[21%] right-[4%]", move: "float", time: "8s" },
  { icon: Book, spot: "top-[39%] right-[13%]", move: "float", time: "7s" },
  { icon: Coffee, spot: "top-[56%] right-[3%]", move: "swing", time: "5s" },
  { icon: Library, spot: "top-[72%] right-[12%]", move: "float", time: "9s" },
  { icon: Utensils, spot: "top-[87%] right-[4%]", move: "swing", time: "6s" },
];

const EMAIL_OPTIONS: Array<{ key: EmailCategory; label: string; description: string }> = [
  { key: "order_confirmation", label: "Order confirmations", description: "When you place an order or a user orders from you" },
  { key: "payment_success", label: "Payment success", description: "When a payment is confirmed, with your invoice link" },
  { key: "listing_approval", label: "Listing approvals", description: "When an admin reviews one of your listings" },
  { key: "seller_application", label: "Seller application decisions", description: "When your seller application is approved or rejected" },
  { key: "price_drop", label: "Wishlist price drops", description: "When a listing you saved drops in price" },
  { key: "message", label: "New messages", description: "When a user or seller messages you about a listing" },
];

const statusStyle: Record<string, string> = {
  none: "bg-slate-100 text-slate-600",
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-700",
  suspended: "bg-red-100 text-red-700",
};

function PageBackground({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-svh overflow-hidden bg-linear-to-br from-[#CAF0F8] via-white to-[#90E0EF] px-5 py-14">
      <style>{`
        @keyframes drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, -40px) scale(1.2); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(-8deg); }
          50% { transform: translateY(-28px) rotate(8deg); }
        }
        @keyframes swing {
          0%, 100% { transform: translateX(-12px) rotate(10deg); }
          50% { transform: translateX(12px) rotate(-10deg); }
        }
      `}</style>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-[#48CAE4]/50 blur-3xl motion-safe:animate-[drift_12s_ease-in-out_infinite]" />
        <div className="absolute -right-24 -bottom-24 size-[28rem] rounded-full bg-[#0096C7]/40 blur-3xl motion-safe:animate-[drift_16s_ease-in-out_infinite_reverse]" />
        {floaters.map(({ icon: Icon, spot, move, time }, i) => (
          <Card
            key={spot}
            className={`absolute hidden size-14 items-center justify-center rounded-2xl rounded-tr-none border-0 bg-white/80 p-0 text-[#0E7C99] shadow-lg motion-reduce:!animate-none lg:flex ${spot}`}
            style={{ animation: `${move} ${time} ease-in-out ${-i}s infinite` }}
          >
            <Icon className="size-7" />
          </Card>
        ))}
      </div>

      <div className="relative mx-auto max-w-4xl">{children}</div>
    </main>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [noticeError, setNoticeError] = useState<string | null>(null);
  const [emailPrefs, setEmailPrefs] = useState<EmailPreferences | null>(null);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    async function loadNotifications() {
      if (!session?.user) return;
      try {
        const data = await notificationsApi.list();
        setNotifications(data.notifications ?? []);
      } catch (err) {
        setNoticeError(err instanceof Error ? err.message : "Could not load notifications.");
      }
    }
    void loadNotifications();
  }, [session?.user]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    emailApi
      .preferences()
      .then((data) => {
        if (!cancelled) {
          setEmailPrefs(data.preferences);
          setSmtpConfigured(data.smtpConfigured);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  async function toggleEmailPreference(key: EmailCategory) {
    if (!emailPrefs || savingPrefs) return;
    const next = { ...emailPrefs, [key]: !emailPrefs[key] };
    setEmailPrefs(next);
    setSavingPrefs(true);
    try {
      const data = await emailApi.updatePreferences({ [key]: next[key] });
      setEmailPrefs(data.preferences);
      toast.success("Email preferences saved.");
    } catch (err) {
      setEmailPrefs(emailPrefs);
      toast.error(err instanceof Error ? err.message : "Could not save email preferences.");
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleMarkRead(id: string) {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n)));
    } catch {
      // non-blocking
    }
  }

  async function handleMarkAllRead() {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
    } catch {
      // non-blocking
    }
  }

  if (isPending) {
    return (
      <PageBackground>
        <div className="h-44 animate-pulse rounded-3xl bg-white/70" />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="h-60 animate-pulse rounded-3xl bg-white/70" />
          <div className="h-60 animate-pulse rounded-3xl bg-white/70" />
        </div>
      </PageBackground>
    );
  }

  if (!session?.user) return null;

  const user = session.user as typeof session.user & {
    role?: string;
    sellerStatus?: string;
  };

  const role = user.role ?? "user";
  const sellerStatus = user.sellerStatus ?? "none";
  const initial = (user.name || user.email || "?").charAt(0).toUpperCase();
  const unread = notifications.filter((n) => !n.readAt).length;

  return (
    <PageBackground>
      {/* Profile header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="overflow-hidden rounded-3xl border-2 border-[#48CAE4]/50 bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] py-0 shadow-xl shadow-[#48CAE4]/30">
          <CardContent className="flex flex-wrap items-center gap-5 p-6 sm:p-8">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt={`${user.name}'s profile`}
                className="size-20 rounded-2xl rounded-tr-none border-4 border-white object-cover shadow-lg"
              />
            ) : (
              <span className="grid size-20 place-items-center rounded-2xl rounded-tr-none border-4 border-white bg-[#03161D] text-3xl font-extrabold text-[#48CAE4] shadow-lg">
                {initial}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-[0.14em] text-[#03161D]/70 uppercase">My account</p>
              <h1 className="truncate text-3xl font-extrabold tracking-tight text-[#03161D]">{user.name}</h1>
              <p className="mt-1 flex items-center gap-2 text-sm text-[#03161D]/80">
                <Mail className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{user.email}</span>
              </p>
            </div>
            <span className="rounded-full bg-[#03161D] px-4 py-1.5 text-sm font-bold text-[#48CAE4] capitalize">
              {role}
            </span>
          </CardContent>
        </Card>
      </motion.div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Profile details */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="min-w-0"
        >
          <Card className="h-full rounded-3xl border-2 border-[#48CAE4]/40 bg-background/90 shadow-lg backdrop-blur-md">
            <CardContent className="px-6 sm:px-7">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <ShieldCheck className="size-5 text-[#0E7C99]" aria-hidden />
                Profile
              </h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="font-semibold">{user.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd className="rounded-full bg-[#CAF0F8] px-3 py-1 text-xs font-bold text-[#0E7C99] capitalize">
                    {role}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Seller status</dt>
                  <dd
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-bold capitalize",
                      statusStyle[sellerStatus] ?? statusStyle.none,
                    )}
                  >
                    {sellerStatus}
                  </dd>
                </div>
              </dl>

              {role === "seller" && sellerStatus === "pending" && (
                <p className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Your seller account is pending admin approval. You can sign in, but you cannot create
                  listings until approved.
                </p>
              )}

              {role === "user" && (
                <Link
                  href="/become-a-seller"
                  className={cn(
                    buttonVariants(),
                    "mt-6 h-12 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110",
                  )}
                >
                  <Store className="size-4" aria-hidden /> Become a seller
                </Link>
              )}

              {role === "admin" && (
                <Link
                  href="/dashboard/admin/approvals"
                  className={cn(
                    buttonVariants(),
                    "mt-6 h-12 rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] px-6 font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110",
                  )}
                >
                  Open admin dashboard
                </Link>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="min-w-0"
        >
          <Card className="h-full rounded-3xl border-2 border-[#48CAE4]/40 bg-background/90 shadow-lg backdrop-blur-md">
            <CardContent className="px-6 sm:px-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Bell className="size-5 text-[#0E7C99]" aria-hidden />
                  Notifications
                  {unread > 0 && (
                    <span className="rounded-full bg-[#48CAE4] px-2.5 py-0.5 text-xs font-bold text-[#03161D]">
                      {unread} new
                    </span>
                  )}
                </h2>
                {unread > 0 && (
                  <button type="button" onClick={() => void handleMarkAllRead()} className="text-xs font-semibold text-[#0E7C99] hover:underline">
                    Mark all read
                  </button>
                )}
              </div>

              {noticeError && (
                <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {noticeError}
                </p>
              )}

              {notifications.length === 0 ? (
                <div className="mt-6 grid place-items-center rounded-2xl border-2 border-dashed border-[#48CAE4]/50 px-4 py-10 text-center">
                  <span className="grid size-12 place-items-center rounded-xl rounded-tr-none bg-[#CAF0F8] text-[#0E7C99]">
                    <Bell className="size-6" aria-hidden />
                  </span>
                  <p className="mt-3 text-sm font-medium">No notifications yet</p>
                  <p className="text-xs text-muted-foreground">Updates about your account will show up here.</p>
                </div>
              ) : (
                <ul className="mt-5 max-h-72 space-y-3 overflow-y-auto overscroll-contain pr-2 [scrollbar-color:#48CAE4_transparent] [scrollbar-width:thin] sm:max-h-80">
                  {notifications.map((item, i) => (
                    <motion.li
                      key={item._id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.07 }}
                    >
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(item._id)}
                        className={cn(
                          "w-full rounded-2xl rounded-tr-none border p-4 text-left transition-colors hover:border-[#48CAE4]",
                          item.readAt ? "border-[#E6EFF2] bg-white/70" : "border-[#48CAE4]/40 bg-white/90",
                        )}
                      >
                        <p className="flex items-center gap-2 text-sm font-semibold [overflow-wrap:anywhere]">
                          {!item.readAt && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-[#0096C7]" />}
                          {item.title}
                        </p>
                        <p className="mt-1 text-sm [overflow-wrap:anywhere] text-muted-foreground">{item.message}</p>
                        <p className="mt-2 text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
                      </button>
                    </motion.li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Email notification preferences */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="mt-6"
      >
        <Card className="rounded-3xl border-2 border-[#48CAE4]/40 bg-background/90 shadow-lg backdrop-blur-md">
          <CardContent className="px-6 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Mail className="size-5 text-[#0E7C99]" aria-hidden />
                Email notifications
              </h2>
              <span className="text-xs font-semibold text-muted-foreground">
                {smtpConfigured ? "Outbound email configured" : "Console preview mode (add SMTP_* on the server to send real emails)"}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose which automated Bechedaw emails you receive at {user.email}. In-app notifications stay enabled.
            </p>

            {emailPrefs ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {EMAIL_OPTIONS.map(({ key, label, description }) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E6EFF2] bg-white/80 p-4 transition hover:border-[#48CAE4]"
                  >
                    <input
                      type="checkbox"
                      checked={emailPrefs[key]}
                      disabled={savingPrefs}
                      onChange={() => void toggleEmailPreference(key)}
                      className="mt-0.5 size-4 accent-[#0096C7]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#00252D]">{label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">Loading preferences...</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </PageBackground>
  );
}