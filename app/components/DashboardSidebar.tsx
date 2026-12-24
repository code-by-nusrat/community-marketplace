"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChartNoAxesCombined,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Store,
  Tag,
  Tags,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Role = "user" | "seller" | "admin";

interface MenuItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

const navigation: Record<Role, { label: string; items: MenuItem[] }[]> = {
  user: [
    {
      label: "USER MENU",
      items: [
        { title: "Overview", url: "/dashboard/user", icon: LayoutDashboard },
        { title: "My Orders", url: "/dashboard/user/orders", icon: ShoppingBag },
        { title: "Messages", url: "/dashboard/user/messages", icon: MessageCircle },
        { title: "My Reviews", url: "/dashboard/user/reviews", icon: Star },
      ],
    },
    {
      label: "ACCOUNT",
      items: [
        { title: "Become a Seller", url: "/dashboard/user/become-seller", icon: Store },
        { title: "My Profile", url: "/dashboard/user/profile", icon: UserRound },
        { title: "Email Preferences", url: "/account", icon: Mail },
      ],
    },
  ],
  seller: [
    {
      label: "SELLER WORKSPACE",
      items: [
        { title: "Overview", url: "/dashboard/seller", icon: LayoutDashboard },
        { title: "My Listings", url: "/dashboard/seller/listings", icon: Package },
        { title: "Create Listing", url: "/dashboard/seller/listings/create", icon: PlusCircle },
        { title: "My Sales", url: "/dashboard/seller/sales", icon: ShoppingBag },
        { title: "My Purchases", url: "/dashboard/seller/purchases", icon: ShoppingBag },
        { title: "Messages", url: "/dashboard/seller/messages", icon: MessageCircle },
      ],
    },
    {
      label: "ACCOUNT",
      items: [
        { title: "Seller Profile", url: "/dashboard/seller/profile", icon: UserRound },
        { title: "Email Preferences", url: "/account", icon: Mail },
      ],
    },
  ],
  admin: [
    {
      label: "ADMINISTRATION",
      items: [
        { title: "Overview", url: "/dashboard/admin", icon: LayoutDashboard },
        { title: "Users", url: "/dashboard/admin/users", icon: Users },
        { title: "Sellers", url: "/dashboard/admin/sellers", icon: Store },
        { title: "Listings", url: "/dashboard/admin/listings", icon: Package },
        { title: "Categories", url: "/dashboard/admin/categories", icon: Tags },
        { title: "Orders", url: "/dashboard/admin/orders", icon: ShoppingBag },
        { title: "Transactions", url: "/dashboard/admin/transactions", icon: CreditCard },
        { title: "Reviews", url: "/dashboard/admin/reviews", icon: Star },
        { title: "Approvals", url: "/dashboard/admin/approvals", icon: ClipboardCheck },
        { title: "Analytics", url: "/dashboard/admin/analytics", icon: ChartNoAxesCombined },
      ],
    },
  ],
};

const roleDetails: Record<Role, { title: string; subtitle: string; initial: string }> = {
  user: { title: "User Workspace", subtitle: "Manage your shopping", initial: "U" },
  seller: { title: "Seller Workspace", subtitle: "Manage your business", initial: "S" },
  admin: { title: "Admin Workspace", subtitle: "Manage the platform", initial: "A" },
};

/* Soft color chips so each menu entry is easy to spot. */
const ICON_TONES = [
  "bg-[#DDF6FB] text-[#087F98]",
  "bg-amber-100 text-amber-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-600",
  "bg-sky-100 text-sky-700",
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);

  const role: Role = pathname.startsWith("/dashboard/seller")
    ? "seller"
    : pathname.startsWith("/dashboard/admin")
      ? "admin"
      : "user";

  const currentRole = roleDetails[role];
  const user = session?.user;
  const displayName = user?.name?.trim() || "My Account";
  const displayImage = user?.image?.trim();
  const initial = (displayName.charAt(0) || currentRole.initial).toUpperCase();

  const roleNavItems = navigation[role].flatMap((group) => group.items);

  function isActive(url: string) {
    if (pathname === url) return true;
    if (!pathname.startsWith(`${url}/`)) return false;

    // Only the most specific matching link stays active. Without this, a parent
    // link such as "My Listings" would also highlight on "Create Listing".
    return !roleNavItems.some(
      (item) =>
        item.url !== url &&
        item.url.length > url.length &&
        (pathname === item.url || pathname.startsWith(`${item.url}/`)),
    );
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <Sidebar
      className="border-r border-[#D7EEF4] text-[#00252D]"
      style={
        {
          "--sidebar": "#F5FCFE",
          "--sidebar-foreground": "#00252D",
          "--sidebar-accent": "#E0F6FB",
          "--sidebar-accent-foreground": "#00252D",
          "--sidebar-border": "#D7EEF4",
          "--sidebar-ring": "#48CAE4",
        } as React.CSSProperties
      }
    >
      <SidebarHeader className="border-b border-[#D7EEF4] bg-white px-5 py-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="grid size-10 -rotate-6 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-white shadow-sm transition-transform group-hover:rotate-6">
            <Tag className="size-5" aria-hidden />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-[#00252D]">
            Bechedaw<span className="text-[#48CAE4]">.com</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="bg-linear-to-b from-white via-[#F5FCFE] to-[#E6F8FC] px-3 py-5">
        {/* workspace card, shaped like a price tag */}
        <div className="relative mb-5 shrink-0 overflow-hidden rounded-3xl rounded-tr-none bg-linear-to-br from-[#48CAE4] to-[#90E0EF] p-4 shadow-md shadow-[#48CAE4]/30">
          <span aria-hidden className="absolute top-3 right-3 size-3 rounded-full bg-white ring-4 ring-white/40" />
          <span aria-hidden className="absolute -right-6 -bottom-8 size-24 rounded-full bg-white/30" />
          <p className="relative text-[10px] font-bold tracking-widest text-[#00404F] uppercase">Current Workspace</p>
          <p className="relative mt-1 text-base font-black text-[#00252D]">{currentRole.title}</p>
          <p className="relative mt-0.5 text-xs font-medium text-[#00404F]">{currentRole.subtitle}</p>
        </div>

        {navigation[role].map((group) => (
          <SidebarGroup key={group.label} className="mb-3 shrink-0 p-0">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-bold tracking-[1.5px] text-[#087F98]">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = isActive(item.url);
                  const Icon = item.icon;
                  const tone = ICON_TONES[roleNavItems.findIndex((entry) => entry.url === item.url) % ICON_TONES.length];
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={active}
                        tooltip={item.title}
                        className={cn(
                          "group/item h-11 gap-3 rounded-2xl px-2 text-sm font-semibold text-[#24434C] transition-all",
                          active
                            ? "bg-linear-to-r from-[#0096C7] to-[#48CAE4] font-bold text-white shadow-md shadow-[#48CAE4]/40 hover:text-white data-active:font-bold data-active:text-white data-active:hover:text-white"
                            : "hover:translate-x-1 hover:bg-white hover:text-[#00252D] hover:shadow-sm",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-xl rounded-tr-none transition-transform group-hover/item:-rotate-6",
                            active ? "bg-white text-[#0096C7]" : tone,
                          )}
                        >
                          <Icon className="size-4" />
                        </span>
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-[#D7EEF4] bg-white p-3">
        <Link
          href="/"
          className="group mb-3 flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-[#087F98] transition hover:bg-[#E0F6FB]"
        >
          <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-1" />
          Back to Marketplace
        </Link>

        <div className="flex items-center gap-3 rounded-2xl border border-[#D7EEF4] bg-[#F5FCFE] p-3">
          {displayImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={displayImage} alt={displayName} className="h-9 w-9 rounded-full object-cover ring-2 ring-[#48CAE4]" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#48CAE4] font-bold text-white">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#00252D]">{displayName}</p>
            <p className="truncate text-xs text-slate-500">{user?.email ?? currentRole.title}</p>
          </div>

          <button
            type="button"
            title={signingOut ? "Signing out..." : "Sign out"}
            aria-label="Sign out"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
          >
            <LogOut size={17} />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}