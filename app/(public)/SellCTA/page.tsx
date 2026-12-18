"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Star, Tag } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Testimonial = {
  _id: string
  comment: string
  rating: number
  reviewerName: string
}

// Set NEXT_PUBLIC_API_URL in .env.local, e.g. http://localhost:5000
const API = process.env.NEXT_PUBLIC_API_URL

export function Testimonials() {
  const [items, setItems] = useState<Testimonial[] | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(`${API}/api/v1/reviews/testimonials`)
      .then((res) => (res.ok ? res.json() : []))
      .then(
        (data) =>
          !cancelled && setItems(Array.isArray(data) ? data : (data.data ?? []))
      )
      .catch(() => !cancelled && setItems([]))
    return () => {
      cancelled = true
    }
  }, [])

  // No reviews yet (or the request failed): hide the section
  if (items && items.length === 0) return null

  return (
    <section id="testimonials" className="bg-[#03161D] px-6 py-24 md:px-8">
      <div className="mx-auto max-w-[75rem]">
        <div className="text-center">
          <p className="text-sm font-bold tracking-[0.14em] text-[#48CAE4] uppercase">
            Community
          </p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            What our community says
          </h2>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {items === null
            ? [0, 1, 2].map((n) => (
                <li
                  key={n}
                  aria-hidden
                  className="h-56 animate-pulse rounded-3xl bg-[#0A2530]"
                />
              ))
            : items.slice(0, 3).map((t, i) => (
                <motion.li
                  key={t._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full gap-5 rounded-3xl border-[#48CAE4]/25 bg-[#0A2530] p-8 text-white shadow-none transition-all hover:-translate-y-1 hover:border-[#48CAE4]">
                    <span
                      className="flex gap-1"
                      role="img"
                      aria-label={`${t.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, s) => (
                        <Star
                          key={s}
                          className={cn(
                            "size-5",
                            s < t.rating
                              ? "fill-[#FFC857] text-[#FFC857]"
                              : "text-white/25"
                          )}
                        />
                      ))}
                    </span>
                    <p className="flex-1 text-lg text-[#E6F3F6]">{t.comment}</p>
                    <span className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-full bg-[#48CAE4] font-bold text-[#03161D]">
                        {t.reviewerName.charAt(0).toUpperCase()}
                      </span>
                      <span className="font-semibold">{t.reviewerName}</span>
                    </span>
                  </Card>
                </motion.li>
              ))}
        </ul>
      </div>
    </section>
  )
}

export function SellCTA() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-[#0096C7] via-[#48CAE4] to-[#B8F1FF] px-6 py-24 md:px-8">
      <span aria-hidden className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-white/30 blur-3xl" />
      <span aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 size-[26rem] rounded-full bg-[#FFC857]/30 blur-3xl" />
      <div className="relative mx-auto flex max-w-[75rem] flex-wrap items-center gap-14">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="min-w-0 flex-[1.3_1_26rem]"
        >
          <h2 className="text-5xl leading-[1.05] font-extrabold tracking-tight text-[#03161D] md:text-6xl">
            Got something to sell?
          </h2>
          <p className="mt-5 max-w-lg text-xl text-[#0B2A33]">
            Turn things you no longer use into cash. Join as a seller and reach
            buyers in your own community.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className={cn(
                buttonVariants(),
                "group h-14 rounded-2xl bg-[#03161D] px-9 text-base font-bold text-[#48CAE4] hover:bg-[#0A2530]"
              )}
            >
              Start Selling{" "}
              <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-14 rounded-2xl border-2 border-[#03161D] bg-transparent px-9 text-base font-bold text-[#03161D] hover:bg-[#03161D] hover:text-[#48CAE4]"
              )}
            >
              Explore Listings
            </Link>
          </div>
        </motion.div>

        <div className="flex min-w-0 flex-[1_1_17rem] justify-center">
          <motion.div
            initial={{ rotate: 16, y: -60, opacity: 0 }}
            whileInView={{ rotate: 5, y: 0, opacity: 1 }}
            whileHover={{ rotate: 0, scale: 1.04 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 90, damping: 9 }}
            style={{ transformOrigin: "50% 0" }}
          >
            <Card className="relative w-72 gap-0 rounded-[28px_6px_28px_28px] border-0 bg-white px-7 pt-11 pb-8 text-center shadow-2xl shadow-[#03161D]/25">
              <span
                aria-hidden
                className="absolute top-4 left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-[#03161D] bg-[#48CAE4]"
              />
              <span className="mx-auto grid size-[72px] place-items-center rounded-[20px_4px_20px_20px] bg-[#03161D]">
                <Tag className="size-9 text-[#48CAE4]" aria-hidden />
              </span>
              <span className="mt-5 text-3xl font-extrabold text-[#03161D]">
                Becha dao!
              </span>
              <span className="mt-1.5 text-[#2F4F58]">
                Post your first listing
              </span>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
export default Testimonials;

