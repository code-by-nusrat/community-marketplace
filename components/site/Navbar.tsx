"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Tag,
  UserCog,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
]

type NavUser = {
  name?: string | null
  email: string
  image?: string | null
  role?: string
  sellerStatus?: string
}

type MenuLink = { label: string; href: string; icon: LucideIcon }

// Links in the profile menu, depending on the role
function getMenuLinks(user: NavUser): MenuLink[] {
  const role = user.role === "admin" || user.role === "seller" ? user.role : "user"
  const base = `/dashboard/${role}`
  const items: MenuLink[] = [{ label: "Dashboard", href: base, icon: LayoutDashboard }]

  // Only approved sellers have listings
  if (role === "seller" && user.sellerStatus === "approved") {
    items.push({ label: "My Listings", href: `${base}/listings`, icon: Package })
  }
  if (role === "user") {
    items.push({ label: "My Orders", href: `${base}/orders`, icon: ShoppingBag })
  }
  if (role === "seller") {
    items.push({ label: "My Orders", href: `${base}/purchases`, icon: ShoppingBag })
  }
  items.push({ label: "Profile Settings", href: `${base}/profile`, icon: UserCog })
  return items
}

function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      {/* Placeholder mark: swap for your real logo, e.g. <Image src="/logo.svg" /> */}
      <span className="grid size-10 -rotate-6 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-white shadow-sm">
        <Tag className="size-5" aria-hidden />
      </span>
      <span className="text-xl font-extrabold tracking-tight">
        Bechedaw<span className="text-[#48CAE4]">.com</span>
      </span>
    </Link>
  )
}

function SearchBar({ className }: { className?: string }) {
  return (
    // A plain GET form: submits to /listings?q=your+search
    <form action="/listings" role="search" className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        name="q"
        required
        aria-label="Search products"
        placeholder="Search products..."
        className="h-11 rounded-full bg-muted/60 pr-28 pl-11"
      />
      <button
        type="submit"
        className="absolute top-1 right-1 h-9 cursor-pointer rounded-full bg-[#48CAE4] px-5 text-sm font-semibold text-white hover:bg-gray-400"
      >
        Search
      </button>
    </form>
  )
}

function AuthButtons({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link
        href="/login"
        onClick={onNavigate}
        className={cn(buttonVariants({ variant: "ghost" }), "rounded-full")}
      >
        Login
      </Link>
      <Link
        href="/register"
        onClick={onNavigate}
        className={cn(
          buttonVariants(),
          "rounded-full bg-[#48CAE4] px-5 font-semibold text-white hover:bg-[#48CAE4]"
        )}
      >
        Register
      </Link>
    </>
  )
}

// Profile picture, or the first letter of the name when there is no picture
function Avatar({ user, className }: { user: NavUser; className?: string }) {
  const label = user.name || user.email
  return user.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={user.image}
      alt={`${label}'s profile picture`}
      className={cn("rounded-full object-cover", className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "grid place-items-center rounded-full bg-[#48CAE4] font-bold text-white",
        className
      )}
    >
      {label.charAt(0).toUpperCase()}
    </span>
  )
}

function UserMenu({
  user,
  onSignOut,
  signingOut,
}: {
  user: NavUser
  onSignOut: () => void
  signingOut: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const itemClass =
    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-400 hover:text-white"

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer rounded-full ring-2 ring-transparent ring-offset-2 transition hover:ring-[#48CAE4] focus-visible:ring-[#48CAE4] focus-visible:outline-none"
      >
        <Avatar user={user} className="size-10 text-base" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-3 w-64 rounded-2xl border bg-background p-2 shadow-xl"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar user={user} className="size-11 shrink-0 text-lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user.name || "My account"}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <div className="my-1 border-t" />
          {getMenuLinks(user).map((item) => (
            <Link
              key={item.label}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <item.icon className="size-4" aria-hidden /> {item.label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={onSignOut}
            disabled={signingOut}
            className={cn(itemClass, "cursor-pointer disabled:opacity-60")}
          >
            <LogOut className="size-4" aria-hidden />
            {signingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      )}
    </div>
  )
}

export function Navbar({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const user = session?.user as NavUser | undefined
  const loggedIn = isAuthenticated || !!user

  const isActive = (href: string) => {
    return href === "/" ? pathname === "/" : pathname.startsWith(href)
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await authClient.signOut()
      setOpen(false)
      router.push("/")
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto w-full max-w-380">
        <div className="flex h-20 items-center gap-4 px-4 md:px-8">
          <Logo />
          <nav aria-label="Main" className="ml-8 hidden shrink-0 gap-1 xl:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-gray-400 hover:text-white",
                  isActive(link.href) &&
                    "bg-gray-400 text-white hover:bg-gray-400 hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <SearchBar className="ml-auto hidden w-full max-w-sm md:block" />

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            {isPending ? (
              <div className="size-10 animate-pulse rounded-full bg-muted" aria-hidden />
            ) : user ? (
              <UserMenu user={user} onSignOut={handleSignOut} signingOut={signingOut} />
            ) : (
              !loggedIn && <AuthButtons />
            )}
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "ml-auto rounded-full md:ml-0 xl:hidden"
              )}
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 font-medium hover:bg-gray-400 hover:text-white",
                      isActive(link.href) && "bg-gray-400 text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="flex flex-col gap-2 border-t p-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 pb-2">
                      <Avatar user={user} className="size-11 shrink-0 text-lg" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{user.name || "My account"}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    {getMenuLinks(user).map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
                      >
                        <item.icon className="size-4" aria-hidden /> {item.label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className={cn(
                        buttonVariants(),
                        "cursor-pointer rounded-full bg-[#48CAE4] font-semibold text-white hover:bg-gray-400 disabled:opacity-60"
                      )}
                    >
                      {signingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  !loggedIn && <AuthButtons onNavigate={() => setOpen(false)} />
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="px-4 pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>
    </header>
  )
}