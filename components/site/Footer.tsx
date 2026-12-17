"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUp, Mail, MapPin, Phone, Send, Tag } from "lucide-react"
import { FaFacebookF, FaInstagram, FaXTwitter, FaYoutube } from "react-icons/fa6"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const columns = [
  {
    title: "Quick links",
    links: [
      { href: "/", label: "Home" },
      { href: "/listings", label: "Browse Listings" },
      { href: "/categories", label: "Categories" },
      { href: "/register", label: "Start Selling" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
]

// Replace with your real profile URLs
const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "X", href: "https://x.com", icon: FaXTwitter },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "YouTube", href: "https://youtube.com", icon: FaYoutube },
]

// Placeholder contact details: replace with your own
const contacts = [
  { icon: Mail, text: "hello@example.com", href: "mailto:hello@example.com" },
  { icon: Phone, text: "+880 1XXX-XXXXXX" },
  { icon: MapPin, text: "Dhaka, Bangladesh" },
]

function Newsletter() {
  const [sent, setSent] = useState(false)

  return (
    <div className="relative rounded-3xl rounded-l-none border border-white/10 bg-[#0A2530] p-6 text-white md:p-10 lg:rounded-l-3xl">
      {/* price-tag punch hole */}
      <span
        aria-hidden
        className="absolute top-5 right-5 size-4 rounded-full bg-[#48CAE4]"
      />
      <div className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
            Get the best deals first
          </h2>
          <p className="mt-2 text-sm text-white/70 md:text-base">
            Fresh listings and selling tips, straight to your inbox.
          </p>
        </div>

        {/* UI only: nothing is sent anywhere */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSent(true)
          }}
          className="lg:pr-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="email"
              required
              aria-label="Email address"
              placeholder="you@example.com"
              onChange={() => setSent(false)}
              className="h-12 rounded-full border-white/10 bg-white px-5 text-neutral-900"
            />
            <Button
              type="submit"
              className="h-12 cursor-pointer rounded-full bg-[#48CAE4] px-6 font-semibold text-[#03161D] hover:bg-[#90E0EF]"
            >
              Subscribe
              <Send className="size-4" />
            </Button>
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm font-medium">
            {sent && "Newsletter signup is coming soon."}
          </p>
        </form>
      </div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="overflow-hidden bg-[#03161D] text-white">
      <div className="mx-auto w-full max-w-[95rem] px-6 pt-12 md:px-8">
        <Newsletter />

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid size-10 -rotate-6 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-[#03161D]">
                <Tag className="size-5" aria-hidden />
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Bechedaw<span className="text-[#48CAE4]">.com</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              A community marketplace to buy and sell pre-owned things with
              people near you.
            </p>
            <ul className="mt-6 flex gap-3">
              {socials.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="grid size-10 place-items-center rounded-full border border-white/20 transition hover:-translate-y-1 hover:bg-[#48CAE4] hover:text-[#03161D]"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="font-bold text-[#48CAE4]">{column.title}</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/70 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="font-bold text-[#48CAE4]">Contact us</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              {contacts.map(({ icon: Icon, text, href }) => (
                <li key={text} className="flex items-center gap-3">
                  <Icon className="size-4 shrink-0 text-[#48CAE4]" aria-hidden />
                  {href ? (
                    <a href={href} className="hover:text-white">
                      {text}
                    </a>
                  ) : (
                    text
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-dashed border-white/20 py-6 text-sm text-white/70 sm:flex-row">
          <p>
            © 2026 Bechedaw.com. All rights reserved.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex cursor-pointer items-center gap-2 hover:text-white"
          >
            Back to top <ArrowUp className="size-4" />
          </button>
        </div>

        {/* oversized wordmark */}
        <p
          aria-hidden
          className="translate-y-[18%] text-center text-[clamp(3rem,15vw,14rem)] leading-none font-black tracking-tighter text-white/5 select-none"
        >
          BECHEDAW
        </p>
      </div>
    </footer>
  )
}