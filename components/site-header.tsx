"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut, Menu, Search, Store, Tag } from "lucide-react"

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

function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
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
        className="absolute top-1 right-1 h-9 cursor-pointer rounded-full bg-[#48CAE4] px-5 text-sm font-semibold text-white hover:bg-[#2FB8D6]"
      >
        Search
      </button>
    </form>
  )
}

function GuestButtons({ onNavigate }: { onNavigate?: () => void }) {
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
          "rounded-full bg-[#48CAE4] px-5 font-semibold text-white hover:bg-[#2FB8D6]"
        )}
      >
        Register
      </Link>
    </>
  )
}

function UserButtons({
  name,
  onNavigate,
  onSignOut,
  signingOut,
}: {
  name: string
  onNavigate?: () => void
  onSignOut: () => void
  signingOut: boolean
}) {
  return (
    <>
      <Link
        href="/account"
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm font-medium transition-colors hover:bg-[#48CAE4]/15 hover:text-[#0E7C99]"
      >
        <span className="grid size-8 place-items-center rounded-full bg-[#48CAE4] text-sm font-bold text-white">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-28 truncate">{name}</span>
      </Link>
      <button
        type="button"
        onClick={onSignOut}
        disabled={signingOut}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "cursor-pointer rounded-full font-semibold hover:border-[#48CAE4] hover:bg-[#48CAE4]/15 hover:text-[#0E7C99] disabled:opacity-60"
        )}
      >
        <LogOut className="size-4" aria-hidden />
        {signingOut ? "Signing out..." : "Sign out"}
      </button>
    </>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const user = session?.user
  const role = (user as { role?: string } | undefined)?.role
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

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
      <div className="mx-auto w-full max-w-[95rem]">
        <div className="flex h-20 items-center gap-4 px-4 md:px-8">
          <Logo />
          <nav aria-label="Main" className="ml-8 hidden shrink-0 gap-1 xl:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-[#48CAE4]/15 hover:text-[#0E7C99]",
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
              <div className="h-10 w-40 animate-pulse rounded-full bg-muted" aria-hidden />
            ) : user ? (
              <UserButtons
                name={user.name || user.email}
                onSignOut={handleSignOut}
                signingOut={signingOut}
              />
            ) : (
              <GuestButtons />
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
                      "rounded-lg px-3 py-2.5 font-medium hover:bg-[#48CAE4]/15 hover:text-[#0E7C99]",
                      isActive(link.href) && "bg-[#48CAE4]/15 text-[#0E7C99]"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {user && role !== "seller" && role !== "admin" && (
                  <Link
                    href="/become-a-seller"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 font-medium hover:bg-[#48CAE4]/15 hover:text-[#0E7C99]"
                  >
                    <Store className="size-4" aria-hidden /> Become a seller
                  </Link>
                )}
              </nav>
              <div className="flex flex-col gap-2 border-t p-4">
                {user ? (
                  <UserButtons
                    name={user.name || user.email}
                    onNavigate={() => setOpen(false)}
                    onSignOut={handleSignOut}
                    signingOut={signingOut}
                  />
                ) : (
                  <GuestButtons onNavigate={() => setOpen(false)} />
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