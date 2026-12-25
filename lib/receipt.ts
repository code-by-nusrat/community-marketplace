import { dashboardApi } from "./dashboard-api";
import { getAuthTokenOrThrow } from "./api";

/**
 * Downloads the server-generated PDF invoice for a paid order.
 * The server owns the receipt number, payment details, and PDF layout.
 */
export async function downloadPdfInvoice(orderId: string): Promise<string> {
  const token = await getAuthTokenOrThrow();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(dashboardApi.invoiceUrl(orderId), { headers, cache: "no-store" });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? "Could not download the PDF invoice.");
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match?.[1] ?? `Bechedaw-Invoice-${orderId.slice(-8).toUpperCase()}.pdf`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  return filename;
}
