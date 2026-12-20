import { cn } from "@/lib/utils";

type Tone = "slate" | "amber" | "blue" | "violet" | "emerald" | "red";

const tones: Record<Tone, string> = {
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  blue: "bg-sky-50 text-sky-700 border-sky-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  red: "bg-red-50 text-red-700 border-red-200",
};

export function StatusBadge({
  value,
  tone = "slate",
}: {
  value: string;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize",
        tones[tone],
      )}
    >
      {value}
    </span>
  );
}

export function orderStatusTone(status: string): Tone {
  if (status === "delivered") return "emerald";
  if (status === "shipped") return "violet";
  if (status === "confirmed") return "blue";
  if (status === "pending") return "amber";
  if (status === "cancelled" || status === "refunded") return "red";
  return "slate";
}

export function paymentStatusTone(status: string): Tone {
  if (status === "paid") return "emerald";
  if (status === "failed" || status === "refunded") return "red";
  if (status === "unpaid") return "amber";
  return "slate";
}
