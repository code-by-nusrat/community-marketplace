import { API_BASE_URL, apiFetch } from "./api";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export type OrderTimelineEntry = {
  status: OrderStatus;
  note?: string;
  at: string;
};

export type Order = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  listingTitle: string;
  listingImage?: string;
  sellerName?: string;
  buyerName?: string;
  buyerEmail?: string;
  timeline: OrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
};

export type Review = {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerName?: string;
  reviewerImage?: string;
  listingTitle?: string;
};

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  categoryName?: string;
  sellerId: string;
  sellerName?: string;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  createdAt: string;
  listingCount?: number;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type SellerApplication = {
  _id: string;
  userId: string;
  status: "pending" | "approved" | "rejected";
  businessName: string;
  description: string;
  documentUrl: string;
  userName?: string;
  userEmail?: string;
  reviewNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
};

export type MonthlyCountPoint = { month: string; count: number };
export type MonthlyRevenuePoint = { month: string; revenue: number };
export type MonthlySpentPoint = { month: string; count: number; spent: number };
export type StatusCount = { status: string; count: number };
export type CategoryCount = { categoryId?: string; name: string; count: number; spent?: number };

export type DashboardSummary = {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  totalReviews: number;
  recentOrders: Order[];
  recentReviews: Review[];
  monthlyOrders?: MonthlySpentPoint[];
  orderStatusDistribution?: StatusCount[];
  topCategories?: CategoryCount[];
};

export type SellerDashboardSummary = {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalOrdersReceived: number;
  totalSalesRevenue: number;
  pendingShipments: number;
  recentOrders: Order[];
  monthlyRevenue?: MonthlyRevenuePoint[];
  monthlyOrders?: MonthlyCountPoint[];
  listingStatusDistribution?: StatusCount[];
  popularCategories?: CategoryCount[];
};

export type Payment = {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: "stripe";
  status: "pending" | "paid" | "failed" | "refunded";
  gatewayResponse?: Record<string, unknown>;
  createdAt: string;
  buyerId?: string;
  buyerName?: string;
  sellerId?: string;
  sellerName?: string;
};

export type CheckoutResponse = {
  mode: "stripe";
  checkoutUrl?: string;
  message: string;
  payment: Payment;
  order: Order;
};

export type WishlistItem = {
  _id: string;
  userId: string;
  listingId: string;
  priceAtSave: number;
  title: string;
  createdAt: string;
  currentPrice: number;
  priceDrop: number;
  listing: Listing;
};

export type EmailCategory =
  | "order_confirmation"
  | "payment_success"
  | "listing_approval"
  | "seller_application"
  | "price_drop"
  | "message";

export type EmailPreferences = Record<EmailCategory, boolean>;

export type Conversation = {
  _id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  buyerId: string;
  sellerId: string;
  lastMessage: string;
  lastSenderId: string;
  lastMessageAt: string;
  buyerUnread: number;
  sellerUnread: number;
  createdAt: string;
  updatedAt: string;
  role?: "buyer" | "seller";
  unread?: number;
  otherParty?: { id: string; name: string; image?: string };
};

export type ChatMessage = {
  _id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

export type Testimonial = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerName: string;
  reviewerImage?: string;
  listingTitle?: string;
};


export type Notification = {
  _id: string;
  userId: string;
  type:
    | "application"
    | "listing"
    | "order"
    | "payment"
    | "review"
    | "system";
  title: string;
  message: string;
  href?: string;
  readAt: string | null;
  createdAt: string;
};

export type AdminUser = {
  id: string;
  name?: string;
  email: string;
  role: "user" | "seller" | "admin";
  sellerStatus?: "none" | "pending" | "approved" | "rejected";
  suspendedUntil?: string | null;
  image?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  createdAt?: string;
  totalOrders?: number;
  totalListings?: number;
  totalSpent?: number;
};





export type AdminUserDetails = {
  user: AdminUser;
  orders: Order[];
  applications: SellerApplication[];
};

export type AdminSellerDetails = {
  user: AdminUser;
  listings: Listing[];
  sales: Order[];
  application: SellerApplication | null;
};

export type AdminAnalytics = {
  summary: {
    totalUsers: number;
    totalSellers: number;
    pendingSellers: number;
    approvedSellers: number;
    rejectedSellers?: number;
    suspendedSellers?: number;
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    totalOrders: number;
    totalRevenue: number;
    pendingApplications: number;
  };
  monthlyOrders: Array<{ month: string; count: number }>;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  monthlyListings: Array<{ month: string; count: number }>;
  listingStatuses: Array<{ status: string; count: number }>;
  popularCategories: Array<{ categoryId: string; name: string; count: number }>;
  approvalTrends: Array<{ month: string; approved: number; rejected: number }>;
};

type QueryValue = string | number | boolean | undefined;

function buildQuery(params?: Record<string, QueryValue>) {
  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) query.set(key, String(value));
  });
  const suffix = query.toString();
  return suffix ? `?${suffix}` : "";
}

export const publicApi = {
  categories: () => apiFetch<{ categories: Category[] }>("/categories"),
  listings: (params?: Record<string, QueryValue>) =>
    apiFetch<{ data: Listing[]; meta: PaginationMeta }>(`/listings${buildQuery(params)}`),
  listing: (id: string) => apiFetch<{ data: Listing }>(`/listings/${encodeURIComponent(id)}`),
  testimonials: () => apiFetch<{ testimonials: Testimonial[] }>("/testimonials"),
};

export const sellerApi = {
  myListings: () => apiFetch<{ data: Listing[] }>("/listings/mine"),

  createListing: (input: {
    title: string;
    description: string;
    images: string[];
    price: number;
    categoryId: string;
    condition: Listing["condition"];
    location: string;
  }) =>
    apiFetch<{ data: Listing; message: string }>("/listings", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateListing: (
    id: string,
    input: Partial<{
      title: string;
      description: string;
      images: string[];
      price: number;
      categoryId: string;
      condition: Listing["condition"];
      location: string;
    }>,
  ) =>
    apiFetch<{ data: Listing; message: string }>(
      `/listings/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    ),

  deleteListing: (id: string) =>
    apiFetch<{ message: string }>(
      `/listings/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    ),

  promoteListing: (id: string, isFeatured: boolean) =>
    apiFetch<{ data: Listing; message: string }>(
      `/listings/${encodeURIComponent(id)}/promote`,
      {
        method: "PATCH",
        body: JSON.stringify({ isFeatured }),
      },
    ),
};

export const wishlistApi = {
  list: () => apiFetch<{ items: WishlistItem[] }>("/wishlist"),
  add: (listingId: string) =>
    apiFetch<{ saved: boolean; listingId: string; message: string }>("/wishlist", {
      method: "POST",
      body: JSON.stringify({ listingId }),
    }),
  remove: (listingId: string) =>
    apiFetch<{ saved: boolean; listingId: string; message: string }>(
      `/wishlist/${encodeURIComponent(listingId)}`,
      { method: "DELETE" },
    ),
};

export const messagesApi = {
  conversations: () => apiFetch<{ conversations: Conversation[] }>("/messages"),
  openForListing: (listingId: string) =>
    apiFetch<{ conversation: Conversation; message: string }>("/messages/open", {
      method: "POST",
      body: JSON.stringify({ listingId }),
    }),
  messages: (conversationId: string) =>
    apiFetch<{ conversation: Conversation; messages: ChatMessage[] }>(
      `/messages/${encodeURIComponent(conversationId)}/messages`,
    ),
  send: (conversationId: string, body: string) =>
    apiFetch<{ message: ChatMessage }>(`/messages/${encodeURIComponent(conversationId)}/messages`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
};

export const emailApi = {
  preferences: () =>
    apiFetch<{ preferences: EmailPreferences; smtpConfigured: boolean }>("/email/preferences"),
  updatePreferences: (patch: Partial<EmailPreferences>) =>
    apiFetch<{ preferences: EmailPreferences; message: string }>("/email/preferences", {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
};

export const paymentsApi = {
  checkout: (orderId: string) =>
    apiFetch<CheckoutResponse>("/payments/checkout", {
      method: "POST",
      body: JSON.stringify({ orderId }),
    }),
  verify: (sessionId: string) =>
    apiFetch<{ message: string; payment: Payment; order: Order }>("/payments/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    }),
  myHistory: () => apiFetch<{ payments: Payment[] }>("/payments/my"),
  adminAll: () => apiFetch<{ payments: Payment[] }>("/admin/transactions"),
};

export const notificationsApi = {
  list: () => apiFetch<{ notifications: Notification[] }>("/notifications"),
  markRead: (id: string) =>
    apiFetch<{ message: string }>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    }),
  markAllRead: () =>
    apiFetch<{ message: string }>("/notifications/read-all", {
      method: "PATCH",
    }),
};

export const adminApi = {
  analytics: () => apiFetch<AdminAnalytics>("/admin/analytics"),
  users: (params?: Record<string, QueryValue>) =>
    apiFetch<{ users: AdminUser[]; meta: PaginationMeta }>(`/admin/users${buildQuery(params)}`),
  updateUser: (
  id: string,
  patch: {
    role?: "user" | "seller" | "admin";
    sellerStatus?: "none" | "pending" | "approved" | "rejected";
    isBanned?: boolean;
    suspendForDays?: 15;
    suspendedUntil?: null;
  },
) =>
  apiFetch<{ message: string; user: AdminUser }>(
    `/admin/users/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    },
  ),
  userOrders: (id: string) =>
    apiFetch<{ orders: Order[] }>(`/admin/users/${encodeURIComponent(id)}/orders`),
  userDetail: (id: string) =>
    apiFetch<AdminUserDetails>(`/admin/users/${encodeURIComponent(id)}`),
  sellers: (params?: Record<string, QueryValue>) =>
    apiFetch<{ sellers: AdminUser[]; meta: PaginationMeta }>(`/admin/sellers${buildQuery(params)}`),
  sellerDetail: (id: string) =>
    apiFetch<AdminSellerDetails>(`/admin/sellers/${encodeURIComponent(id)}/details`),
  applications: (params?: Record<string, QueryValue>) =>
    apiFetch<{ applications: SellerApplication[] }>(`/seller-applications${buildQuery(params)}`),
  reviewApplication: (
    id: string,
    input: { decision: "approved" | "rejected"; reviewNote?: string },
  ) =>
    apiFetch<{ message: string; application: SellerApplication }>(
      `/seller-applications/${encodeURIComponent(id)}/review`,
      { method: "PATCH", body: JSON.stringify(input) },
    ),
  listings: (params?: Record<string, QueryValue>) =>
    apiFetch<{ data: Listing[]; meta: PaginationMeta }>(`/listings/admin/all${buildQuery(params)}`),
  reviewListing: (
    id: string,
    patch: { status?: Listing["status"]; isFeatured?: boolean },
  ) =>
    apiFetch<{ message: string; data: Listing }>(
      `/listings/admin/${encodeURIComponent(id)}/review`,
      { method: "PATCH", body: JSON.stringify(patch) },
    ),
  categories: (includeInactive = true) =>
    apiFetch<{ categories: Category[] }>(`/categories${buildQuery({ includeInactive })}`),
  createCategory: (input: { name: string; description: string; image: string; isActive?: boolean }) =>
    apiFetch<{ message: string; category: Category }>("/categories", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateCategory: (
    id: string,
    input: Partial<{ name: string; description: string; image: string; isActive: boolean }>,
  ) =>
    apiFetch<{ message: string; category: Category }>(`/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  deleteCategory: (id: string) =>
    apiFetch<{ message: string }>(`/categories/${encodeURIComponent(id)}`, { method: "DELETE" }),
  orders: (params?: Record<string, QueryValue>) =>
    apiFetch<{ orders: Order[]; meta: PaginationMeta }>(`/admin/orders${buildQuery(params)}`),
  refundOrder: (id: string) =>
    apiFetch<{ message: string; order: Order }>(`/admin/orders/${encodeURIComponent(id)}/refund`, {
      method: "PATCH",
    }),
  reviews: () => apiFetch<{ reviews: Review[] }>("/admin/reviews"),
  deleteReview: (id: string) =>
    apiFetch<{ message: string }>(`/admin/reviews/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  transactions: () => apiFetch<{ payments: Payment[] }>("/admin/transactions"),
  deleteListing: (id: string) =>
    apiFetch<{ message: string }>(`/admin/listings/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export const dashboardApi = {
  summary: () => apiFetch<{ summary: DashboardSummary }>("/orders/summary"),
  orders: () => apiFetch<{ orders: Order[] }>("/orders"),
  order: (id: string) => apiFetch<{ order: Order }>(`/orders/${encodeURIComponent(id)}`),
  createOrder: (input: { listingId: string; shippingAddress: string }) =>
    apiFetch<{ message: string; order: Order }>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  markShipped: (id: string) =>
    apiFetch<{ message: string; order: Order }>(`/orders/${encodeURIComponent(id)}/ship`, {
      method: "PATCH",
    }),
  markDelivered: (id: string) =>
    apiFetch<{ message: string; order: Order }>(
      `/orders/${encodeURIComponent(id)}/deliver`,
      { method: "PATCH" },
    ),
  sellerSales: () => apiFetch<{ orders: Order[] }>("/orders/sales"),
  sellerSummary: () => apiFetch<{ summary: SellerDashboardSummary }>("/orders/seller-summary"),
  receipt: (id: string) =>
    apiFetch<{
      receipt: { order: Order; receiptNumber: string; issuedAt: string };
    }>(`/orders/${encodeURIComponent(id)}/receipt`),
  invoiceMeta: (id: string) =>
    apiFetch<{
      invoice: { orderId: string; receiptNumber: string; filename: string; downloadUrl: string };
    }>(`/orders/${encodeURIComponent(id)}/invoice`),
  invoiceUrl: (id: string) =>
    `${API_BASE_URL}/orders/${encodeURIComponent(id)}/invoice.pdf`,
  myReviews: () => apiFetch<{ reviews: Review[] }>("/reviews/me"),
  reviewForOrder: (orderId: string) =>
    apiFetch<{ review: Review | null }>(`/reviews/order/${encodeURIComponent(orderId)}`),
  createReview: (input: { orderId: string; rating: number; comment: string }) =>
    apiFetch<{ message: string; review: Review }>("/reviews", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  myApplication: () =>
    apiFetch<{ application: SellerApplication | null }>("/seller-applications/me"),
  submitApplication: (input: {
    businessName: string;
    description: string;
    documentUrl: string;
  }) =>
    apiFetch<{ message: string; application: SellerApplication }>("/seller-applications", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateSellerProfile: (input: { businessName: string; businessDescription: string }) =>
    apiFetch<{ message: string; profile: { businessName: string; businessDescription: string } }>(
      "/seller-applications/profile",
      { method: "PATCH", body: JSON.stringify(input) },
    ),
};

export type AIAssistantListing = {
  id: string;
  title: string;
  price: number;
  condition: Listing["condition"];
  location: string;
  image?: string;
  categoryName: string;
};

export type AIAssistantChatRequest = {
  message: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
};

export type AIAssistantChatResponse = {
  reply: string;
  listings: AIAssistantListing[];
  intent: "search" | "faq";
  provider: "gemini" | "fallback";
};

export const assistantApi = {
  chat: (input: AIAssistantChatRequest) =>
    apiFetch<AIAssistantChatResponse>("/ai/chat", {
      method: "POST",
      body: JSON.stringify(input),
    }),
};

export function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
