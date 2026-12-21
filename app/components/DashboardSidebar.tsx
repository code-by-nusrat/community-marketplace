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
      label: "BUYER MENU",
      items: [
        { title: "Overview", url: "/dashboard/user", icon: LayoutDashboard },
        { title: "My Orders", url: "/dashboard/user/orders", icon: ShoppingBag },
        { title: "My Reviews", url: "/dashboard/user/reviews", icon: Star },
      ],
    },
    {
      label: "ACCOUNT",
      items: [
        { title: "Become a Seller", url: "/dashboard/user/become-seller", icon: Store },
        { title: "My Profile", url: "/dashboard/user/profile", icon: UserRound },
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
      ],
    },
    {
      label: "ACCOUNT",
      items: [{ title: "Seller Profile", url: "/dashboard/seller/profile", icon: UserRound }],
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
  user: { title: "Buyer Workspace", subtitle: "Manage your shopping", initial: "B" },
  seller: { title: "Seller Workspace", subtitle: "Manage your business", initial: "S" },
  admin: { title: "Admin Workspace", subtitle: "Manage the platform", initial: "A" },
};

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
      className="border-r border-[#16343D] bg-[#00171F] text-white"
      style={
        {
          "--sidebar": "#00171F",
          "--sidebar-foreground": "#FFFFFF",
          "--sidebar-accent": "#16343D",
          "--sidebar-accent-foreground": "#FFFFFF",
          "--sidebar-border": "#16343D",
          "--sidebar-ring": "#48CAE4",
        } as React.CSSProperties
      }
    >
      <SidebarHeader className="border-b border-[#16343D] bg-[#00171F] px-5 py-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-10 -rotate-6 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-white shadow-sm">
            <Tag className="size-5" aria-hidden />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-white">
            Bechedaw<span className="text-[#48CAE4]">.com</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="bg-[#00171F] px-3 py-5">
        <div className="mb-5 rounded-xl border border-[#16343D] bg-[#0B2630] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Current Workspace
          </p>
          <p className="mt-1 text-sm font-bold text-[#48CAE4]">{currentRole.title}</p>
          <p className="mt-1 text-xs text-slate-400">{currentRole.subtitle}</p>
        </div>

        {navigation[role].map((group) => (
          <SidebarGroup key={group.label} className="mb-4 p-0">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-500">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = isActive(item.url);
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={active}
                        tooltip={item.title}
                        className={cn(
                          "h-11 rounded-xl px-3 text-sm font-medium text-slate-300 transition-all",
                          "hover:bg-[#16343D] hover:text-white",
                          "data-[active=true]:bg-[#48CAE4] data-[active=true]:font-bold data-[active=true]:text-[#00171F]",
                          "data-[active=true]:hover:bg-[#48CAE4] data-[active=true]:hover:text-[#00171F]",
                        )}
                      >
                        <Icon className="h-4.5 w-4.5" />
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

      <SidebarFooter className="border-t border-[#16343D] bg-[#00171F] p-4">
        <Link
          href="/"
          className="mb-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-[#16343D] hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Marketplace
        </Link>

        <div className="flex items-center gap-3 rounded-xl border border-[#16343D] bg-[#0B2630] p-3">
          {displayImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayImage}
              alt={displayName}
              className="h-9 w-9 rounded-full object-cover ring-1 ring-[#48CAE4]/40"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#48CAE4] font-bold text-[#00171F]">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{displayName}</p>
            <p className="truncate text-xs text-slate-400">{user?.email ?? currentRole.title}</p>
          </div>

          <button
            type="button"
            title={signingOut ? "Signing out..." : "Sign out"}
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={17} />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}