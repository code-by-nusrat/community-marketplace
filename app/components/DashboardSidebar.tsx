
"use client"
import { Tag } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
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
} from "@/components/ui/sidebar"

import {
    LayoutDashboard,
    ShoppingBag,
    Heart,
    MessageCircle,
    Star,
    UserRound,
    Store,
    Package,
    PlusCircle,
    ChartNoAxesCombined,
    Users,
    Tags,
    ClipboardCheck,
    Flag,
    CreditCard,
    Settings,
    ArrowLeft,
    LogOut,
    type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

type Role = "user" | "seller" | "admin"

interface MenuItem {
    title: string
    url: string
    icon: LucideIcon
}

const navigation: Record<
    Role,
    { label: string; items: MenuItem[] }[]
> = {
    user: [
        {
            label: "BUYER MENU",
            items: [
                { title: "Overview", url: "/dashboard/user", icon: LayoutDashboard },
                { title: "My Orders", url: "/dashboard/user/orders", icon: ShoppingBag },
                { title: "Wishlist", url: "/dashboard/user/wishlist", icon: Heart },
                { title: "My Reviews", url: "/dashboard/user/reviews", icon: Star },
                { title: "Messages", url: "/dashboard/user/messages", icon: MessageCircle },
            ],
        },
        {
            label: "ACCOUNT",
            items: [
                { title: "Become a Seller", url: "/dashboard/user/become-seller", icon: Store },
                { title: "My Profile", url: "/dashboard/user/profile", icon: UserRound },
                { title: "Settings", url: "/dashboard/user/settings", icon: Settings },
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
                { title: "Analytics", url: "/dashboard/seller/analytics", icon: ChartNoAxesCombined },
                { title: "Messages", url: "/dashboard/seller/messages", icon: MessageCircle },
            ],
        },
        {
            label: "ACCOUNT",
            items: [
                { title: "Seller Profile", url: "/dashboard/seller/profile", icon: UserRound },
                { title: "Settings", url: "/dashboard/seller/settings", icon: Settings },
            ],
        },
    ],

    admin: [
        {
            label: "ADMINISTRATION",
            items: [
                { title: "Overview", url: "/dashboard/admin", icon: LayoutDashboard },
                { title: "Manage Users", url: "/dashboard/admin/users", icon: Users },
                { title: "Manage Sellers", url: "/dashboard/admin/sellers", icon: Store },
                { title: "Manage Listings", url: "/dashboard/admin/listings", icon: Package },
                { title: "Categories", url: "/dashboard/admin/categories", icon: Tags },
                { title: "Manage Orders", url: "/dashboard/admin/orders", icon: ShoppingBag },
                { title: "Transactions", url: "/dashboard/admin/transactions", icon: CreditCard },
                { title: "Manage Reviews", url: "/dashboard/admin/reviews", icon: Star },
                { title: "Approvals", url: "/dashboard/admin/approvals", icon: ClipboardCheck },
                { title: "Reports", url: "/dashboard/admin/reports", icon: Flag },
                { title: "Analytics", url: "/dashboard/admin/analytics", icon: ChartNoAxesCombined },
            ],
        },
        {
            label: "ACCOUNT",
            items: [
                { title: "Settings", url: "/dashboard/admin/settings", icon: Settings },
            ],
        },
    ],
}

const roleDetails = {
    user: {
        title: "Buyer Workspace",
        subtitle: "Manage your shopping",
        initial: "B",
    },
    seller: {
        title: "Seller Workspace",
        subtitle: "Manage your business",
        initial: "S",
    },
    admin: {
        title: "Admin Workspace",
        subtitle: "Manage the platform",
        initial: "A",
    },
}

export function DashboardSidebar() {
    const pathname = usePathname()

    // Automatically detect dashboard type from URL
    const role: Role = pathname.startsWith("/dashboard/seller")
        ? "seller"
        : pathname.startsWith("/dashboard/admin")
            ? "admin"
            : "user"

    const currentRole = roleDetails[role]

    const isActive = (url: string) => {
        return pathname === url || pathname.startsWith(`${url}/`)
    }

    return (
        <Sidebar
            className="border-r border-[#16343D] bg-[#00171F] text-white"
            style={{
                "--sidebar": "#00171F",
                "--sidebar-foreground": "#FFFFFF",
                "--sidebar-accent": "#16343D",
                "--sidebar-accent-foreground": "#FFFFFF",
                "--sidebar-border": "#16343D",
                "--sidebar-ring": "#48CAE4",
            } as React.CSSProperties}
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
                    <p className="mt-1 text-sm font-bold text-[#48CAE4]">
                        {currentRole.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        {currentRole.subtitle}
                    </p>
                </div>

                {navigation[role].map((group) => (
                    <SidebarGroup key={group.label} className="mb-4 p-0">
                        <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-bold tracking-[1.5px] text-slate-500">
                            {group.label}
                        </SidebarGroupLabel>

                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {group.items.map((item) => {
                                    const active = isActive(item.url)
                                    const Icon = item.icon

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
                                                    "data-[active=true]:hover:bg-[#48CAE4] data-[active=true]:hover:text-[#00171F]"
                                                )}
                                            >
                                                <Icon className="h-[18px] w-[18px]" />
                                                <span>{item.title}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    )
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
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#48CAE4] font-bold text-[#00171F]">
                        {currentRole.initial}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                            My Account
                        </p>
                        <p className="text-xs text-slate-400">
                            {currentRole.title}
                        </p>
                    </div>

                    <button
                        type="button"
                        title="Sign out"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                        <LogOut size={17} />
                    </button>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}
