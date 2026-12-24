"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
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
  { label: "Facebook", icon: FaFacebookF, hover: "hover:bg-[#1877F2]" },
  { label: "X", icon: FaXTwitter, hover: "hover:bg-[#00252D]" },
  { label: "Instagram", icon: FaInstagram, hover: "hover:bg-pink-500" },
  { label: "YouTube", icon: FaYoutube, hover: "hover:bg-red-500" },
]

// Placeholder contact details: replace with your own
const contacts = [
  { icon: Mail, text: "hello@example.com", href: "mailto:hello@example.com" },
  { icon: Phone, text: "+880 1XXX-XXXXXX" },
  { icon: MapPin, text: "Dhaka, Bangladesh" },
]

function Newsletter() {
  const [sent, setSent] = useState(false)
  const reduce = useReducedMotion()

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-3xl rounded-l-none border-2 border-dashed border-[#48CAE4] bg-white p-6 shadow-lg shadow-[#48CAE4]/20 md:p-10 lg:rounded-l-3xl"
    >
      {/* price-tag punch hole */}
      <span aria-hidden className="absolute top-5 right-5 size-4 rounded-full border-4 border-[#48CAE4] bg-[#E0F7FC]" />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -bottom-6 left-1/2 text-[#48CAE4]/15"
        animate={reduce ? undefined : { x: [-160, 160, -160], rotate: [-12, 12, -12] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      >
        <Send className="size-28" />
      </motion.span>
      <div className="relative grid items-center gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-[#00252D] md:text-3xl">
            Get the{" "}
            <span className="bg-linear-to-r from-[#0096C7] via-violet-500 to-pink-500 bg-clip-text text-transparent">best deals</span>{" "}
            first
          </h2>
          <p className="mt-2 text-sm text-slate-600 md:text-base">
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
              className="h-12 rounded-full border-[#B9E8F0] bg-[#F4FCFE] px-5 text-neutral-900"
            />
            <Button
              type="submit"
              className="h-12 cursor-pointer rounded-full bg-linear-to-r from-[#0096C7] to-[#48CAE4] px-6 font-bold text-white shadow-md hover:brightness-110"
            >
              Subscribe
              <Send className="size-4" />
            </Button>
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm font-medium text-[#087F98]">
            {sent && "Newsletter signup is coming soon."}
          </p>
        </form>
      </div>
    </motion.div>
  )
}

export function Footer() {
  const reduce = useReducedMotion()

  return (
    <footer className="relative overflow-hidden border-t border-[#D7EEF4] bg-linear-to-br from-[#E0F7FC] via-white to-[#FFF1DC] text-[#00252D]">
      <div className="relative mx-auto w-full max-w-[95rem] px-6 pt-12 md:px-8">
        <Newsletter />

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <motion.span
                className="grid size-10 origin-top place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-white shadow-md"
                animate={reduce ? undefined : { rotate: [-10, 4, -10] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Tag className="size-5" aria-hidden />
              </motion.span>
              <span className="text-xl font-black tracking-tight">
                Bechedaw<span className="text-[#0096C7]">.com</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600">
              A community marketplace to buy and sell pre-owned things with
              people near you.
            </p>
            <ul className="mt-6 flex gap-3">
              {socials.map(({ label, icon: Icon, hover }) => (
                <li key={label}>
                  <a
                    aria-label={label}
                    className={`grid size-10 place-items-center rounded-full border border-[#B9E8F0] bg-white text-[#087F98] shadow-sm transition hover:-translate-y-1 hover:rotate-12 hover:border-transparent hover:text-white ${hover}`}
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="inline-block rounded-full bg-white px-3 py-1 text-sm font-black text-[#087F98] shadow-sm">{column.title}</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="group inline-flex items-center gap-2 text-slate-600 transition hover:translate-x-1 hover:text-[#0096C7]">
                      <span aria-hidden className="size-1.5 rounded-full bg-[#B9E8F0] transition-all group-hover:w-4 group-hover:bg-[#0096C7]" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h3 className="inline-block rounded-full bg-white px-3 py-1 text-sm font-black text-[#087F98] shadow-sm">Contact us</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {contacts.map(({ icon: Icon, text, href }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-2xl rounded-tr-none bg-[#DDF6FB] text-[#087F98]">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  {href ? (
                    <a href={href} className="hover:text-[#0096C7]">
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

        <div className="flex flex-col items-center justify-between gap-3 border-t border-dashed border-[#B9E8F0] py-6 text-sm text-slate-600 sm:flex-row">
          <p>© 2026 Bechedaw.com. All rights reserved.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 font-bold text-[#087F98] shadow-sm transition hover:-translate-y-1"
          >
            Back to top
            <motion.span aria-hidden animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
              <ArrowUp className="size-4" />
            </motion.span>
          </button>
        </div>

        {/* oversized wordmark, rippling letter by letter */}
        <p aria-hidden className="flex translate-y-[18%] justify-center text-[clamp(3rem,15vw,14rem)] leading-none font-black tracking-tighter select-none">
          {"BECHEDAW".split("").map((letter, i) => (
            <motion.span
              key={i}
              className="inline-block bg-linear-to-b from-[#48CAE4]/40 to-violet-300/20 bg-clip-text text-transparent"
              animate={reduce ? undefined : { y: ["0%", "-10%", "0%"] }}
              transition={{ duration: 2, delay: i * 0.15, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }}
            >
              {letter}
            </motion.span>
          ))}
        </p>
      </div>
    </footer>
  )
}