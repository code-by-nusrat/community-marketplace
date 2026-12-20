import type { Order } from "./dashboard-api";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function downloadReceipt(
  order: Order,
  receiptNumber: string,
  issuedAt: string,
  buyerName: string,
) {
  const amount = new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(order.amount);

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Receipt ${escapeHtml(receiptNumber)}</title>
<style>
  body { font-family: Arial, sans-serif; color: #00252D; margin: 40px; }
  h1 { color: #0096C7; margin-bottom: 4px; }
  .muted { color: #64748b; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin-top: 28px; }
  th, td { text-align: left; padding: 10px 0; border-bottom: 1px solid #E2EDF1; font-size: 14px; }
  th { width: 180px; color: #64748b; font-weight: 600; }
  .total { font-size: 20px; font-weight: 800; color: #002F39; }
</style>
</head>
<body>
<h1>Bechedaw.com</h1>
<p class="muted">Payment receipt · ${escapeHtml(receiptNumber)}</p>
<table>
  <tr><th>Order ID</th><td>${escapeHtml(order._id)}</td></tr>
  <tr><th>Listing</th><td>${escapeHtml(order.listingTitle)}</td></tr>
  <tr><th>Buyer</th><td>${escapeHtml(buyerName)}</td></tr>
  <tr><th>Seller</th><td>${escapeHtml(order.sellerName ?? "Bechedaw seller")}</td></tr>
  <tr><th>Payment status</th><td>${escapeHtml(order.paymentStatus)}</td></tr>
  <tr><th>Order status</th><td>${escapeHtml(order.status)}</td></tr>
  <tr><th>Date</th><td>${escapeHtml(new Date(issuedAt).toLocaleString())}</td></tr>
  <tr><th>Amount paid</th><td class="total">${escapeHtml(amount)}</td></tr>
</table>
<p class="muted" style="margin-top:32px">Thank you for shopping with Bechedaw.com.</p>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${receiptNumber}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
