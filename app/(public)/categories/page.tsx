"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Armchair,
  Bike,
  BookOpen,
  Refrigerator,
  Shirt,
  Smartphone,
} from "lucide-react"

import { Card } from "@/components/ui/card"

// tone = the card's color; dur / delay make every tag swing at its own pace
const categories = [
  { name: "Electronics", tone: "#48CAE4", slug: "electronics", icon: Smartphone, note: "Phones, laptops, gadgets", dur: "5.2s", delay: "0s" },
  { name: "Furniture", tone: "#FFC857", slug: "furniture", icon: Armchair, note: "Sofas, beds, tables", dur: "6s", delay: "-1.2s" },
  { name: "Vehicles", tone: "#FF8A7A", slug: "vehicles", icon: Bike, note: "Bikes and bicycles", dur: "4.8s", delay: "-2.4s" },
  { name: "Books", tone: "#6EE7B7", slug: "books", icon: BookOpen, note: "Textbooks and novels", dur: "5.6s", delay: "-0.6s" },
  { name: "Fashion", tone: "#B79CFF", slug: "fashion", icon: Shirt, note: "Clothing and shoes", dur: "6.4s", delay: "-3.1s" },
  { name: "Home Appliances", tone: "#7DB8FF", slug: "home-appliances", icon: Refrigerator, note: "Kitchen and home", dur: "5s", delay: "-1.8s" },
]

export function PopularCategories() {
  return (
    <section id="categories" className="overflow-hidden bg-[#03161D] px-6 pt-24 pb-28 text-white md:px-8">
      <div className="mx-auto max-w-300">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-[0.14em] text-[#48CAE4] uppercase">Shop by category</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Popular categories</h2>
            <p className="mt-3.5 text-lg text-[#B8D4DB]">Pick a tag and start browsing.</p>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-2 font-semibold text-[#48CAE4] hover:underline">
            View all <ArrowRight className="size-[18px]" />
          </Link>
        </div>

        <ul className="mt-14 flex flex-wrap gap-x-7 gap-y-9">
          {categories.map(({ name, slug, icon: Icon, note, dur, delay, tone }, i) => (
            <motion.li
              key={slug}
              initial={{ opacity: 0, y: -32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ type: "spring", stiffness: 110, damping: 14, delay: i * 0.1 }}
              className="relative flex min-w-0 flex-[1_1_10rem] flex-col"
            >
              {/* rail */}
              <span aria-hidden className="absolute -inset-x-2.5 top-0 border-t-2 border-dashed border-[#48CAE4]/40" />

              <Link
                href={`/listings?category=${slug}`}
                className="cat-swing group relative flex flex-1 flex-col pt-10"
                style={{ animationDuration: dur, animationDelay: delay, "--tone": tone } as React.CSSProperties}
              >
                {/* nail and string */}
                <span aria-hidden className="absolute -top-[5px] left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-(--tone)" />
                <span aria-hidden className="absolute top-0 left-1/2 h-14 w-0.5 -translate-x-1/2 bg-[#48CAE4]/70" />

                <Card className="relative flex-1 items-center gap-1.5 rounded-t-[28px] rounded-b-[20px] border-(--tone)/40 bg-[#0A2530] px-4 pt-11 pb-6 text-center text-white shadow-none transition-all duration-300 group-hover:-translate-y-2 group-hover:border-(--tone) group-hover:bg-[#0E3442] group-hover:shadow-xl group-hover:shadow-(--tone)/25">
                  {/* punched hole */}
                  <span aria-hidden className="absolute top-3 left-1/2 size-3.5 -translate-x-1/2 rounded-full border-2 border-(--tone) bg-[#03161D]" />

                  <span className="mb-3 grid size-[72px] place-items-center rounded-[22px_4px_22px_22px] bg-(--tone) transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <Icon className="cat-bob size-[34px] text-[#03161D] motion-safe:animate-[bob_2.4s_ease-in-out_infinite]" aria-hidden />
                  </span>
                  <span className="text-xl leading-tight font-bold">{name}</span>
                  <span className="text-sm text-[#B8D4DB]">{note}</span>
                  <span className="mt-auto grid size-9 place-items-center rounded-full border-[1.5px] border-(--tone) text-(--tone) transition-colors group-hover:bg-(--tone) group-hover:text-[#03161D]">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </Card>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
export default PopularCategories;

