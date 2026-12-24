
"use client"

import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  Armchair,
  ArrowRight,
  Bike,
  BookOpen,
  Package,
  Refrigerator,
  Search,
  Shirt,
  Smartphone,
  Sparkles,
  Star,
} from "lucide-react"

import { publicApi, type Category } from "@/lib/dashboard-api"

type IconItem = {
  icon: typeof Smartphone
  tone: string
  light: string
  note: string
}

const FALLBACK: Array<{ name: string; slug: string } & IconItem> = [
  {
    name: "Electronics",
    slug: "electronics",
    icon: Smartphone,
    tone: "#0077B6",
    light: "#CAF0F8",
    note: "Phones, laptops, gadgets",
  },
  {
    name: "Furniture",
    slug: "furniture",
    icon: Armchair,
    tone: "#008F7A",
    light: "#CCF3E8",
    note: "Sofas, beds, tables",
  },
  {
    name: "Vehicles",
    slug: "vehicles",
    icon: Bike,
    tone: "#E58A00",
    light: "#FFF0C2",
    note: "Bikes and bicycles",
  },
  {
    name: "Books",
    slug: "books",
    icon: BookOpen,
    tone: "#7952B3",
    light: "#E9DDFB",
    note: "Textbooks and novels",
  },
  {
    name: "Fashion",
    slug: "fashion",
    icon: Shirt,
    tone: "#DB4C8A",
    light: "#FCE0EF",
    note: "Clothing and shoes",
  },
  {
    name: "Home Appliances",
    slug: "home-appliances",
    icon: Refrigerator,
    tone: "#E76F51",
    light: "#FFE1D6",
    note: "Kitchen and home",
  },
]

const EXTRA_COLORS = [
  { tone: "#0077B6", light: "#CAF0F8" },
  { tone: "#008F7A", light: "#CCF3E8" },
  { tone: "#E58A00", light: "#FFF0C2" },
  { tone: "#7952B3", light: "#E9DDFB" },
  { tone: "#DB4C8A", light: "#FCE0EF" },
  { tone: "#E76F51", light: "#FFE1D6" },
]

function pickVisual(name: string, index: number): IconItem {
  const n = name.toLowerCase()

  const match = FALLBACK.find(
    (f) =>
      n.includes(f.slug) ||
      n.includes(f.name.toLowerCase().split(" ")[0]!)
  )

  if (match) return match

  return {
    icon: Package,
    ...EXTRA_COLORS[index % EXTRA_COLORS.length]!,
    note: "Explore available listings",
  }
}

function useCategories() {
  const [categories, setCategories] = useState<Category[] | null>(null)

  useEffect(() => {
    let cancelled = false

    publicApi.categories()
      .then((d) => {
        if (!cancelled) {
          setCategories(d.categories.filter((c) => c.isActive))
        }
      })
      .catch(() => {
        if (!cancelled) setCategories([])
      })

    return () => {
      cancelled = true
    }
  }, [])

  return categories
}

function Glow() {
  const reduce = useReducedMotion()

  const blobs = [
    {
      className: "left-[-100px] top-10 size-80 bg-[#48CAE4]/30",
      duration: 12,
    },
    {
      className: "right-[-100px] top-1/3 size-96 bg-[#FF70A6]/20",
      duration: 15,
    },
    {
      className: "bottom-[-100px] left-1/3 size-80 bg-[#FFD166]/30",
      duration: 17,
    },
    {
      className: "right-1/4 top-[-100px] size-72 bg-[#9B8AFB]/20",
      duration: 14,
    },
  ]

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {blobs.map((blob, i) => (
        <motion.div
          key={i}
          aria-hidden
          className={`absolute rounded-full blur-3xl ${blob.className}`}
          animate={
            reduce
              ? undefined
              : {
                  x: [0, 35, -20, 0],
                  y: [0, -25, 20, 0],
                  scale: [1, 1.15, 0.9, 1],
                }
          }
          transition={{
            duration: blob.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

function CategoryCard({
  item,
  index,
}: {
  item: {
    id: string
    name: string
    href: string
    note?: string
    description?: string
    icon: typeof Smartphone
    tone: string
    light: string
  }
  index: number
}) {
  const reduce = useReducedMotion()
  const Icon = item.icon

  const description =
    item.description || item.note || "Explore available listings."

  return (
    <motion.li
      initial={
        reduce
          ? false
          : { opacity: 0, y: 45, scale: 0.9, rotate: index % 2 ? 2 : -2 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: 0,
      }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: (index % 6) * 0.09,
        type: "spring",
        stiffness: 110,
        damping: 15,
      }}
      whileHover={reduce ? undefined : { y: -10, scale: 1.025 }}
      className="h-full"
    >
      <a
        href={item.href}
        className="group relative flex h-full min-h-[275px] flex-col overflow-hidden rounded-[2rem] border-2 border-white p-6 shadow-lg transition-all duration-500 hover:shadow-2xl"
        style={{
          background: `linear-gradient(145deg, ${item.light} 0%, #FFFFFF 75%, ${item.light} 120%)`,
          boxShadow: `0 12px 35px ${item.tone}20`,
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-2"
          style={{
            background: `linear-gradient(90deg, ${item.tone}, #48CAE4, #FFD166, ${item.tone})`,
          }}
        />

        <motion.div
          aria-hidden
          className="absolute -right-14 -top-14 size-48 rounded-full blur-3xl"
          style={{ backgroundColor: item.tone, opacity: 0.13 }}
          animate={
            reduce
              ? undefined
              : { scale: [1, 1.5, 1], opacity: [0.1, 0.2, 0.1] }
          }
          transition={{
            duration: 5 + index,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <Icon
          aria-hidden
          className="absolute -bottom-9 -right-8 size-40 -rotate-12 opacity-[0.07] transition-all duration-700 group-hover:rotate-0 group-hover:scale-125"
          style={{ color: item.tone }}
        />

        <motion.div
          aria-hidden
          className="absolute right-8 top-8 size-3 rounded-full"
          style={{ backgroundColor: item.tone }}
          animate={
            reduce ? undefined : { y: [0, -8, 0], scale: [1, 1.3, 1] }
          }
          transition={{
            duration: 2.5,
            delay: index * 0.2,
            repeat: Infinity,
          }}
        />

        <div className="relative flex items-center justify-between">
          <motion.span
            className="grid size-[76px] place-items-center rounded-[25px] text-white shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${item.tone}, #48CAE4)`,
              boxShadow: `0 12px 28px ${item.tone}55`,
            }}
            whileHover={
              reduce
                ? undefined
                : { rotate: -12, scale: 1.15, borderRadius: "50%" }
            }
            transition={{ type: "spring", stiffness: 250 }}
          >
            <motion.span
              animate={reduce ? undefined : { y: [0, -5, 0] }}
              transition={{
                duration: 2.5,
                delay: index * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Icon className="size-9" aria-hidden />
            </motion.span>
          </motion.span>

          <span
            className="grid size-11 place-items-center rounded-full shadow-sm transition-all duration-300 group-hover:rotate-45 group-hover:text-white"
            style={{
              backgroundColor: item.light,
              color: item.tone,
            }}
          >
            <ArrowRight className="size-5" />
          </span>
        </div>

        <div className="relative mt-6">
          <h3 className="text-xl font-black tracking-tight text-[#00313B] transition-colors group-hover:text-[#0077B6]">
            {item.name}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
            {description}
          </p>
        </div>

        <div className="relative mt-auto flex items-center justify-between pt-6">
          <span
            className="rounded-full px-4 py-2 text-xs font-extrabold shadow-sm"
            style={{
              backgroundColor: item.light,
              color: item.tone,
            }}
          >
            Explore category
          </span>

          <span
            className="grid size-9 place-items-center rounded-full text-white shadow-md transition-all duration-300 group-hover:scale-110"
            style={{
              background: `linear-gradient(135deg, ${item.tone}, #48CAE4)`,
            }}
          >
            <ArrowRight className="size-4" />
          </span>
        </div>
      </a>
    </motion.li>
  )
}

export default function CategoriesPage() {
  const reduce = useReducedMotion()
  const categories = useCategories()
  const [search, setSearch] = useState("")

  const items =
    categories && categories.length > 0
      ? categories.map((c, i) => ({
          id: c._id,
          name: c.name,
          href: `/listings?categoryId=${encodeURIComponent(c._id)}`,
          description: c.description,
          ...pickVisual(c.name, i),
        }))
      : FALLBACK.map((f) => ({
          ...f,
          id: f.slug,
          href: `/listings?category=${f.slug}`,
          description: f.note,
        }))

  const visible = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#E0F7FA] via-[#F5EDFF] to-[#FFF1E6] px-6 py-12 text-[#00252D] md:px-8">
      <Glow />

      <div className="relative mx-auto max-w-6xl">
        {/* CATEGORY HEADING */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-[#087F98]">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              Explore collections
            </div>

            <h1 className="mt-3 text-4xl font-black tracking-tight text-[#00313B] md:text-5xl">
              All{" "}
              <span className="bg-gradient-to-r from-[#0077B6] via-[#9B59B6] to-[#DB4C8A] bg-clip-text text-transparent">
                Categories
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 md:text-base">
              Browse different collections and discover amazing deals
              from your community.
            </p>
          </div>

          <span className="rounded-full border-2 border-white bg-white/80 px-5 py-2.5 text-sm font-bold text-[#087F98] shadow-md">
            {visible.length}{" "}
            {visible.length === 1 ? "category" : "categories"}
          </span>
        </motion.div>

        {/* SEARCH */}
        <div className="relative mt-8 max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#087F98]" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="h-12 w-full rounded-2xl border-2 border-white bg-white/90 pl-12 pr-5 text-sm font-medium text-[#00313B] shadow-lg outline-none transition focus:border-[#48CAE4] focus:ring-4 focus:ring-[#48CAE4]/20"
          />
        </div>

        {/* CATEGORY CARDS */}
        {visible.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 rounded-3xl border-2 border-dashed border-[#B9E8F0] bg-white/85 px-6 py-16 text-center shadow-lg"
          >
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#CAF0F8] text-[#0077B6]">
              <Search className="size-8" />
            </div>

            <h3 className="mt-4 text-xl font-black text-[#00313B]">
              No categories found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search term.
            </p>

            <button
              onClick={() => setSearch("")}
              className="mt-5 rounded-full bg-gradient-to-r from-[#0077B6] to-[#48CAE4] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
            >
              Clear search
            </button>
          </motion.div>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, i) => (
              <CategoryCard key={item.id} item={item} index={i} />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
