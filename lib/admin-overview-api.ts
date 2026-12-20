import { apiFetch } from "@/lib/api";

export type MonthlyPoint = {
  month: string; // YYYY-MM
  listings: number;
  orders: number;
  revenue: number;
};

export type AdminOverview = {
  users: { total: number; buyers: number; banned: number };
  sellers: { total: number; pending: number; approved: number; rejected: number; suspended?: number };
  listings: { total: number; active: number; pending: number; sold: number; rejected: number };
  orders: { total: number; byStatus: Record<string, number> };
  revenue: { total: number; paidPayments: number };
  monthly: MonthlyPoint[];
  generatedAt: string;
};

export class OverviewError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function fetchAdminOverview(signal?: AbortSignal): Promise<AdminOverview> {
  try {
    return await apiFetch<AdminOverview>("/admin/overview", { signal });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load the overview.";
    throw new OverviewError(message, 500);
  }
}
