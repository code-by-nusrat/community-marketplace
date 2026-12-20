"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, Armchair, Bike, BookOpen, Package, Refrigerator, Shirt, Smartphone } from "lucide-react"

import { Card } from "@/components/ui/card"
import { publicApi, type Category } from "@/lib/dashboard-api"

type IconItem = { icon: typeof Smartphone; tone: string; note: string; dur: string; delay: string }

const FALLBACK: Array<{ name: string; slug: string } & IconItem> = [
  { name: "Electronics", slug: "electronics", icon: Smartphone, tone: "#48CAE4", note: "Phones, laptops, gadgets", dur: "5.2s", delay: "0s" },
  { name: "Furniture", slug: "furniture", icon: Armchair, tone: "#FFC857", note: "Sofas, beds, tables", dur: "6s", delay: "-1.2s" },
  { name: "Vehicles", slug: "vehicles", icon: Bike, tone: "#FF8A7A", note: "Bikes and bicycles", dur: "4.8s", delay: "-2.4s" },
  { name: "Books", slug: "books", icon: BookOpen, tone: "#6EE7B7", note: "Textbooks and novels", dur: "5.6s", delay: "-0.6s" },
  { name: "Fashion", slug: "fashion", icon: Shirt, tone: "#B79CFF", note: "Clothing and shoes", dur: "6.4s", delay: "-3.1s" },
  { name: "Home Appliances", slug: "home-appliances", icon: Refrigerator, tone: "#7DB8FF", note: "Kitchen and home", dur: "5s", delay: "-1.8s" },
]

function pickVisual(name: string, index: number): IconItem {
  const n = name.toLowerCase()
  const match = FALLBACK.find((f) => n.includes(f.slug) || n.includes(f.name.toLowerCase().split(" ")[0]!))
  if (match) return match
  const tones = ["#48CAE4", "#FFC857", "#FF8A7A", "#6EE7B7", "#B79CFF", "#7DB8FF"]
  return { icon: Package, tone: tones[index % tones.length]!, note: "Browse listings", dur: `${4.8 + (index % 4) * 0.4}s`, delay: `-${(index % 5) * 0.6}s` }
}

function useCategories() {
  const [categories, setCategories] = useState<Category[] | null>(null)
  useEffect(() => {
    let cancelled = false
    publicApi.categories()
      .then((d) => { if (!cancelled) setCategories(d.categories.filter((c) => c.isActive)) })
      .catch(() => { if (!cancelled) setCategories([]) })
    return () => { cancelled = true }
  }, [])
  return categories
}

export function PopularCategories() {
  const categories = useCategories()
  const items = (categories && categories.length > 0)
    ? categories.slice(0, 6).map((c, i) => {
        const visual = pickVisual(c.name, i);
        return { id: c._id, name: c.name, href: `/listings?categoryId=${encodeURIComponent(c._id)}`, ...visual, note: c.description || visual.note };
      })
    : FALLBACK.map((f) => ({ ...f, id: f.slug, href: `/listings?category=${f.slug}` }))

  return (
    <section id="categories" className="overflow-hidden bg-[#03161D] px-6 pt-24 pb-28 text-white md:px-8">
      <div className="mx-auto max-w-300">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold tracking-[0.14em] text-[#48CAE4] uppercase">Shop by category</p>
            <h2 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Popular categories</h2>
            <p className="mt-3.5 text-lg text-[#B8D4DB]">Pick a category and start browsing real listings.</p>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-2 font-semibold text-[#48CAE4] hover:underline">
            View all <ArrowRight className="size-[18px]" />
          </Link>
        </div>

        <ul className="mt-14 flex flex-wrap gap-x-7 gap-y-9">
          {items.map(({ id, name, href, icon: Icon, note, dur, delay, tone }, i) => (
            <motion.li key={id} initial={{ opacity: 0, y: -32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ type: "spring", stiffness: 110, damping: 14, delay: i * 0.1 }} className="relative flex min-w-0 flex-[1_1_10rem] flex-col">
              <span aria-hidden className="absolute -inset-x-2.5 top-0 border-t-2 border-dashed border-[#48CAE4]/40" />
              <Link href={href} className="cat-swing group relative flex flex-1 flex-col pt-10" style={{ animationDuration: dur, animationDelay: delay, "--tone": tone } as React.CSSProperties}>
                <span aria-hidden className="absolute -top-[5px] left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-(--tone)" />
                <span aria-hidden className="absolute top-0 left-1/2 h-14 w-0.5 -translate-x-1/2 bg-[#48CAE4]/70" />
                <Card className="relative flex-1 items-center gap-1.5 rounded-t-[28px] rounded-b-[20px] border-(--tone)/40 bg-[#0A2530] px-4 pt-11 pb-6 text-center text-white shadow-none transition-all duration-300 group-hover:-translate-y-2 group-hover:border-(--tone) group-hover:bg-[#0E3442] group-hover:shadow-xl group-hover:shadow-(--tone)/25">
                  <span aria-hidden className="absolute top-3 left-1/2 size-3.5 -translate-x-1/2 rounded-full border-2 border-(--tone) bg-[#03161D]" />
                  <span className="mb-3 grid size-[72px] place-items-center rounded-[22px_4px_22px_22px] bg-(--tone) transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <Icon className="cat-bob size-[34px] text-[#03161D] motion-safe:animate-[bob_2.4s_ease-in-out_infinite]" aria-hidden />
                  </span>
                  <span className="text-xl leading-tight font-bold">{name}</span>
                  <span className="text-sm text-[#B8D4DB] line-clamp-2">{note}</span>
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

export default function CategoriesPage() {
  const categories = useCategories()
  const items = (categories && categories.length > 0)
    ? categories.map((c, i) => ({ id: c._id, name: c.name, href: `/listings?categoryId=${encodeURIComponent(c._id)}`, description: c.description, ...pickVisual(c.name, i) }))
    : FALLBACK.map((f) => ({ ...f, id: f.slug, href: `/listings?category=${f.slug}`, description: f.note }))

  return (
    <main className="min-h-screen bg-[#03161D] px-6 py-16 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold tracking-[0.14em] text-[#48CAE4] uppercase">Categories</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">Browse by category<span className="text-[#48CAE4]">.</span></h1>
        <p className="mt-4 max-w-2xl text-[#B8D4DB]">Find pre-owned items across the community marketplace. Every category links to real, approved listings.</p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ id, name, href, description, icon: Icon, tone }) => (
            <Link key={id} href={href} className="group rounded-3xl border border-white/10 bg-[#0A2530] p-6 transition hover:-translate-y-1 hover:border-[#48CAE4]/50">
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-14 place-items-center rounded-2xl" style={{ backgroundColor: tone }}>
                  <Icon className="size-7 text-[#03161D]" />
                </span>
                <span className="grid size-10 place-items-center rounded-full border border-white/15 text-[#48CAE4] transition group-hover:bg-[#48CAE4] group-hover:text-[#03161D]">
                  <ArrowRight className="size-4" />
                </span>
              </div>
              <h2 className="mt-5 text-2xl font-bold">{name}</h2>
              <p className="mt-2 text-sm leading-6 text-[#B8D4DB]">{description || "Browse listings in this category."}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
