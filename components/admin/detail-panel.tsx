import type { ReactNode } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";

const pillStyles: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  shipped: "bg-sky-50 text-sky-700 ring-sky-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  banned: "bg-red-50 text-red-700 ring-red-200",
  suspended: "bg-orange-50 text-orange-700 ring-orange-200",
  refunded: "bg-slate-100 text-slate-600 ring-slate-200",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-200",
};

export function AdminStatusPill({ value }: { value?: string }) {
  const label = value || "none";
  const style = pillStyles[label] ?? "bg-slate-100 text-slate-600 ring-slate-200";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${style}`}>
      {label}
    </span>
  );
}

export function AdminDetailGrid({ items }: { items: Array<{ label: string; value: ReactNode }> }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</dt>
          <dd className="mt-1 break-words text-sm text-[#00252D]">{item.value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdminDetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h4 className="text-sm font-bold text-[#00252D]">{title}</h4>
      {children}
    </section>
  );
}

export function AdminDetailPanel({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#D7E6EB] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold text-[#00252D]">{title}</h3>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        <Button size="sm" variant="outline" className="h-8 rounded-lg" onClick={onClose} aria-label="Close details">
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </Button>
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return <p className="rounded-xl border border-dashed border-[#D7E6EB] bg-[#F7FBFC] p-4 text-sm text-slate-500">{message}</p>;
}
