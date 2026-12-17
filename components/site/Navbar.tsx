"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Search, Tag } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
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

export function Navbar({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean
}) {
 const pathname = usePathname()
const [open, setOpen] = useState(false)
  const isActive = (href: string) => {
  return href === "/"
    ? pathname === "/"
    : pathname.startsWith(href)
}
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto w-full max-w-380">
        <div className="flex h-20 items-center gap-4 px-4 md:px-8">
          <Logo />
        <nav
          aria-label="Main"
          className="ml-8 hidden shrink-0 gap-1 xl:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:bg-gray-400 hover:text-white",
                isActive(link.href) &&
                  "bg-gray-400 text-white hover:bg-gray-400 hover:text-white"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
          <SearchBar className="ml-auto hidden w-full max-w-sm md:block" />

          {!isAuthenticated && (
            <div className="ml-auto hidden shrink-0 items-center gap-2 md:ml-0 md:flex">
              <AuthButtons />
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "ml-auto rounded-full xl:hidden",
                !isAuthenticated && "md:ml-0"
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
                      "rounded-lg px-3 py-2.5 font-medium hover:bg-orange-50 hover:text-orange-600",
                      isActive(link.href) && "bg-orange-50 text-orange-600"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              {!isAuthenticated && (
                <div className="flex flex-col gap-2 border-t p-4">
                  <AuthButtons onNavigate={() => setOpen(false)} />
                </div>
              )}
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