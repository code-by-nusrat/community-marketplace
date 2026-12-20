import type { Category, Listing } from "@/lib/dashboard-api";
import { cn } from "@/lib/utils";

export const FALLBACK_IMAGE = "/gadgets-1515940175183-6798529cb860.avif";

export const CONDITION_OPTIONS: Array<{ value: Listing["condition"]; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export function conditionLabel(condition: Listing["condition"]) {
  return CONDITION_OPTIONS.find((option) => option.value === condition)?.label ?? condition;
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Resolve a legacy category slug, name or id against the API categories. */
export function resolveCategory(categories: Category[], value: string) {
  const needle = slugify(value);
  return (
    categories.find((category) => category._id === value) ??
    categories.find((category) => slugify(category.name) === needle) ??
    categories.find((category) => slugify(category.name).includes(needle))
  );
}

export function ListingGridSkeleton({
  count = 8,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className,
      )}
      aria-busy="true"
      aria-label="Loading listings"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-[#BFE7F1]"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-[#D9EEF4]" />
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#D9EEF4]" />
            <div className="h-3 w-full animate-pulse rounded bg-[#E7F4F8]" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[#E7F4F8]" />
            <div className="mt-auto h-10 w-full animate-pulse rounded-xl bg-[#D9EEF4]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyPanel({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-[#9ADBEF] bg-[#F4FBFD] px-6 py-14 text-center",
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-full bg-[#D3F0FA] text-2xl text-[#0A6A83]"
      >
        ✦
      </span>
      <h3 className="mt-5 text-xl font-bold text-[#03161D]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#2F4F58]">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ErrorPanel({
  message,
  onRetry,
  title = "We couldn't load this right now",
  className,
}: {
  message: string;
  onRetry: () => void;
  title?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex min-h-60 flex-col items-center justify-center rounded-3xl border border-[#FFC857]/60 bg-[#FFF9E8] px-6 py-12 text-center",
        className,
      )}
    >
      <h3 className="text-xl font-bold text-[#03161D]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#5B4B1F]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 cursor-pointer rounded-full bg-[#03161D] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0A2530]"
      >
        Try again
      </button>
    </div>
  );
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  return error instanceof Error && error.message ? error.message : fallback;
}
