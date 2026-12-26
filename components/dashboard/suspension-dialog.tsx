"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3, ShieldAlert } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api";

const BLOCKED_MESSAGE =
  "Your account has been blocked. Please contact support.";

const SUSPENSION_MESSAGE =
  "Your account has been suspended for 15 days. Your dashboard and marketplace activities will be available again after your suspension ends.";

type AccountStatus = {
  isBanned: boolean;
  suspendedUntil: string | null;
  suspensionActive: boolean;
  serverTime: string;
};

function isBlockedError(error: unknown): boolean {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    message === BLOCKED_MESSAGE.toLowerCase() ||
    message.includes("account has been blocked") ||
    message.includes("account_banned")
  );
}

function formatEndDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days} days, ${hours} hours, ${minutes} minutes`;
  if (hours > 0) return `${hours} hours, ${minutes} minutes, ${seconds} seconds`;
  return `${minutes} minutes, ${seconds} seconds`;
}

/**
 * Shared by user, seller, and admin dashboards. Reads the live MongoDB status
 * from /api/v1/account/status (never JWT claims) so bans and suspensions take
 * effect immediately, survive page refreshes, and clear automatically on expiry.
 */
export function SuspensionDialog() {
  const router = useRouter();
  const [status, setStatus] = useState<AccountStatus | null>(null);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [now, setNow] = useState(0);
  const redirected = useRef(false);
  const expiryRefreshed = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const data = await apiFetch<AccountStatus>("/account/status");
      if (data.suspendedUntil && data.suspensionActive) {
        expiryRefreshed.current = false;
      }
      setClockOffsetMs(Date.parse(data.serverTime) - Date.now());
      setStatus(data);
    } catch (error) {
      if (isBlockedError(error)) {
        if (!redirected.current) {
          redirected.current = true;
          router.replace("/login?error=ACCOUNT_BLOCKED");
        }
        return;
      }
      // Keep the dashboard usable on transient errors; the interval retries.
    }
  }, [router]);

  useEffect(() => {
    setNow(Date.now());
    void refresh();

    const statusInterval = window.setInterval(() => {
      void refresh();
    }, 20_000);
    const tickInterval = window.setInterval(() => {
      setNow(Date.now());
    }, 1_000);

    return () => {
      window.clearInterval(statusInterval);
      window.clearInterval(tickInterval);
    };
  }, [refresh]);

  const endMs = status?.suspendedUntil
    ? Date.parse(status.suspendedUntil)
    : Number.NaN;
  const remainingMs =
    status?.suspensionActive && Number.isFinite(endMs)
      ? endMs - (now + clockOffsetMs)
      : 0;
  const suspended = status?.suspensionActive === true && remainingMs > 0;

  useEffect(() => {
    if (
      status?.suspensionActive === true &&
      remainingMs <= 0 &&
      !expiryRefreshed.current
    ) {
      expiryRefreshed.current = true;
      void refresh();
    }
  }, [status?.suspensionActive, remainingMs, refresh]);

  return (
    <Dialog
      open={suspended}
      onOpenChange={() => {
        // Non-dismissible while the suspension is active.
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-lg rounded-3xl border border-[#D7EEF4] bg-white p-6 shadow-2xl sm:p-8"
      >
        <DialogHeader className="gap-3">
          <span className="grid size-12 place-items-center rounded-2xl rounded-tr-none bg-amber-100 text-amber-700">
            <ShieldAlert className="size-6" aria-hidden />
          </span>
          <DialogTitle className="text-2xl font-black tracking-tight text-[#00252D]">
            Account Suspended
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-slate-600">
            {SUSPENSION_MESSAGE}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-2xl border border-[#E0E9EC] bg-[#F5FAFC] p-4">
          <div className="flex items-start gap-3">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-[#0096C7]" aria-hidden />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Suspension ends
              </p>
              <p className="text-sm font-bold text-[#00252D]">
                {status?.suspendedUntil ? formatEndDate(status.suspendedUntil) : "—"}
              </p>
            </div>
          </div>
          <div className="border-t border-[#E0E9EC] pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Time remaining
            </p>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-[#0096C7]">
              {formatRemaining(remainingMs)}
            </p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          Your access will resume automatically after your suspension ends. You
          do not need to contact support or create a new account.
        </p>
      </DialogContent>
    </Dialog>
  );
}
