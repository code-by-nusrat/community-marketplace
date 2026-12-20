"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Star } from "lucide-react"

import { Card } from "@/components/ui/card"
import { publicApi, type Testimonial } from "@/lib/dashboard-api"
import { cn } from "@/lib/utils"

export function Testimonials() {
  const [items, setItems] = useState<Testimonial[] | null>(null)

  useEffect(() => {
    let cancelled = false
    publicApi
      .testimonials()
      .then((data) => {
        if (!cancelled) setItems(data.testimonials ?? [])
      })
      .catch(() => {
        if (!cancelled) setItems([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (items && items.length === 0) return null

  return (
    <section id="testimonials" className="bg-[#03161D] px-6 py-24 md:px-8">
      <div className="mx-auto max-w-[75rem]">
        <div className="text-center">
          <p className="text-sm font-bold tracking-[0.14em] text-[#48CAE4] uppercase">Community</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-white md:text-5xl">What our community says</h2>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {items === null
            ? [0, 1, 2].map((n) => <li key={n} aria-hidden className="h-56 animate-pulse rounded-3xl bg-[#0A2530]" />)
            : items.slice(0, 3).map((t, i) => (
                <motion.li key={t._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <Card className="h-full gap-5 rounded-3xl border-[#48CAE4]/25 bg-[#0A2530] p-8 text-white shadow-none transition-all hover:-translate-y-1 hover:border-[#48CAE4]">
                    <span className="flex gap-1" role="img" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, s) => (
                        <Star key={s} className={cn("size-5", s < t.rating ? "fill-[#FFC857] text-[#FFC857]" : "text-white/25")} />
                      ))}
                    </span>
                    <p className="flex-1 text-lg text-[#E6F3F6]">{t.comment}</p>
                    <span className="flex items-center gap-3">
                      <span className="grid size-11 place-items-center rounded-full bg-[#48CAE4] font-bold text-[#03161D]">
                        {(t.reviewerName || "B").charAt(0).toUpperCase()}
                      </span>
                      <span>
                        <span className="block font-semibold">{t.reviewerName}</span>
                        {t.listingTitle && <span className="block text-xs text-[#9BC2CC]">About {t.listingTitle}</span>}
                      </span>
                    </span>
                  </Card>
                </motion.li>
              ))}
        </ul>
      </div>
    </section>
  )
}

export default Testimonials
