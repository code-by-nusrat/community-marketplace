
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  type LucideIcon,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Tag,
  UserCog,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

type NavUser = {
  name?: string | null;
  email: string;
  image?: string | null;
  role?: string;
  sellerStatus?: string;
};

type MenuLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavbarProps = {
  isAuthenticated?: boolean;
  variant?: "default" | "dashboard";
};

function getMenuLinks(user: NavUser): MenuLink[] {
  const role =
    user.role === "admin" || user.role === "seller"
      ? user.role
      : "user";

  const base = `/dashboard/${role}`;

  const items: MenuLink[] = [
    {
      label: "Dashboard",
      href: base,
      icon: LayoutDashboard,
    },
  ];

  if (role === "seller" && user.sellerStatus === "approved") {
    items.push({
      label: "My Listings",
      href: `${base}/listings`,
      icon: Package,
    });
  }

  if (role === "user") {
    items.push({
      label: "My Orders",
      href: `${base}/orders`,
      icon: ShoppingBag,
    });
  }

  if (role === "seller") {
    items.push({
      label: "My Orders",
      href: `${base}/purchases`,
      icon: ShoppingBag,
    });
  }

  if (role !== "admin") {
    items.push({
      label: "Wishlist",
      href: "/wishlist",
      icon: Heart,
    });
  }

  items.push(
    {
      label: "Email Preferences",
      href: "/account",
      icon: Mail,
    },
    {
      label: "Profile Settings",
      href: `${base}/profile`,
      icon: UserCog,
    }
  );

  return items;
}

function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      <span className="grid size-10 -rotate-6 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-white shadow-sm">
        <Tag className="size-5" aria-hidden />
      </span>

      <span className="text-xl font-extrabold tracking-tight text-[#00252D]">
        Bechedaw
        <span className="text-[#48CAE4]">.com</span>
      </span>
    </Link>
  );
}

function SearchBar({ className }: { className?: string }) {
  return (
    <form
      action="/listings"
      role="search"
      className={cn("relative", className)}
    >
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
        className="h-10 rounded-full border-[#D7EEF4] bg-[#F5FAFC] pr-24 pl-11 focus-visible:ring-[#48CAE4]"
      />

      <button
        type="submit"
        className="absolute top-1 right-1 h-8 cursor-pointer rounded-full bg-[#48CAE4] px-4 text-sm font-semibold text-[#00252D] transition hover:bg-[#32B9D5]"
      >
        Search
      </button>
    </form>
  );
}

function AuthButtons({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <>
      <Link
        href="/login"
        onClick={onNavigate}
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "rounded-full"
        )}
      >
        Login
      </Link>

      <Link
        href="/register"
        onClick={onNavigate}
        className={cn(
          buttonVariants(),
          "rounded-full bg-[#48CAE4] px-5 font-semibold text-white hover:bg-[#32B9D5]"
        )}
      >
        Register
      </Link>
    </>
  );
}

function Avatar({
  user,
  className,
}: {
  user: NavUser;
  className?: string;
}) {
  const label = user.name || user.email;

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
  );
}

function UserMenu({
  user,
  onSignOut,
  signingOut,
}: {
  user: NavUser;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass =
    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-[#E8F8FC] hover:text-[#087F98]";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="cursor-pointer rounded-full ring-2 ring-transparent ring-offset-2 transition hover:ring-[#48CAE4] focus-visible:ring-[#48CAE4] focus-visible:outline-none"
      >
        <Avatar user={user} className="size-9 text-sm sm:size-10" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-3 w-64 rounded-2xl border border-[#D7EEF4] bg-white p-2 shadow-xl"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar user={user} className="size-11 shrink-0 text-lg" />

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#00252D]">
                {user.name || "My account"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <div className="my-1 border-t border-[#E2EDF1]" />

          {getMenuLinks(user).map((item) => (
            <Link
              key={item.label}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <item.icon className="size-4" aria-hidden />
              {item.label}
            </Link>
          ))}

          <button
            type="button"
            role="menuitem"
            onClick={onSignOut}
            disabled={signingOut}
            className={cn(
              itemClass,
              "cursor-pointer disabled:opacity-60"
            )}
          >
            <LogOut className="size-4" aria-hidden />
            {signingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}

export function Navbar({
  isAuthenticated = false,
  variant = "default",
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user as NavUser | undefined;
  const loggedIn = isAuthenticated || !!user;

  const showWishlist = !!user && user.role !== "admin";

  const isActive = (href: string) => {
    return href === "/"
      ? pathname === "/"
      : pathname.startsWith(href);
  };

  async function handleSignOut() {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await authClient.signOut();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  // Dashboard navbar: compact, full-width layout
  if (variant === "dashboard") {
    return (
      <div className="flex h-full min-h-0 w-full min-w-0 items-center gap-2 sm:gap-3">
        <SearchBar className="min-w-0 max-w-2xl flex-1" />

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {showWishlist && (
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              title="Wishlist"
              className={cn(
                buttonVariants({
                  variant: "ghost",
                  size: "icon",
                }),
                "size-9 rounded-xl text-[#16343D] hover:bg-[#E8F8FC] hover:text-[#0096C7] sm:size-10",
                isActive("/wishlist") &&
                  "bg-[#E8F8FC] text-[#0096C7]"
              )}
            >
              <Heart className="size-5" aria-hidden />
            </Link>
          )}

          {isPending ? (
            <div
              className="size-9 animate-pulse rounded-full bg-muted sm:size-10"
              aria-hidden
            />
          ) : user ? (
            <UserMenu
              user={user}
              onSignOut={handleSignOut}
              signingOut={signingOut}
            />
          ) : (
            !loggedIn && (
              <div className="flex items-center gap-1">
                <AuthButtons />
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  // Default public marketplace navbar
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
                aria-current={
                  isActive(link.href) ? "page" : undefined
                }
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-[#E8F8FC] hover:text-[#087F98]",
                  isActive(link.href) &&
                    "bg-[#E8F8FC] text-[#087F98]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <SearchBar className="ml-auto hidden w-full max-w-sm md:block" />

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            {showWishlist && (
              <Link
                href="/wishlist"
                aria-label="Wishlist"
                title="Wishlist"
                aria-current={
                  isActive("/wishlist") ? "page" : undefined
                }
                className={cn(
                  buttonVariants({
                    variant: "ghost",
                    size: "icon",
                  }),
                  "rounded-full",
                  isActive("/wishlist") &&
                    "bg-[#E8F8FC] text-[#087F98]"
                )}
              >
                <Heart className="size-5" aria-hidden />
              </Link>
            )}

            {isPending ? (
              <div
                className="size-10 animate-pulse rounded-full bg-muted"
                aria-hidden
              />
            ) : user ? (
              <UserMenu
                user={user}
                onSignOut={handleSignOut}
                signingOut={signingOut}
              />
            ) : (
              !loggedIn && <AuthButtons />
            )}
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  size: "icon",
                }),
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
                      "rounded-lg px-3 py-2.5 font-medium hover:bg-[#E8F8FC] hover:text-[#087F98]",
                      isActive(link.href) &&
                        "bg-[#E8F8FC] text-[#087F98]"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}

                {showWishlist && (
                  <Link
                    href="/wishlist"
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2.5 font-medium hover:bg-[#E8F8FC]",
                      isActive("/wishlist") &&
                        "bg-[#E8F8FC] text-[#087F98]"
                    )}
                  >
                    <Heart className="size-4" aria-hidden />
                    Wishlist
                  </Link>
                )}
              </nav>

              <div className="flex flex-col gap-2 border-t p-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 pb-2">
                      <Avatar
                        user={user}
                        className="size-11 shrink-0 text-lg"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {user.name || "My account"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    {getMenuLinks(user).map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          buttonVariants({
                            variant: "outline",
                          }),
                          "rounded-full"
                        )}
                      >
                        <item.icon className="size-4" aria-hidden />
                        {item.label}
                      </Link>
                    ))}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className={cn(
                        buttonVariants(),
                        "cursor-pointer rounded-full bg-[#48CAE4] font-semibold text-white hover:bg-[#32B9D5] disabled:opacity-60"
                      )}
                    >
                      {signingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  !loggedIn && (
                    <AuthButtons
                      onNavigate={() => setOpen(false)}
                    />
                  )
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
  );
}
