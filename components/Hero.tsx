"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { MotionConfig, motion, type Variants } from "framer-motion"
import {
  ArrowRight,
  Bike,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Smartphone,
  Sofa,
  Store,
  type LucideIcon,
} from "lucide-react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import { cn } from "@/lib/utils"

type Slide = {
  badge: string
  icon: LucideIcon
  title: string
  highlight: string
  text: string
  cta: string
  href: string
  // Files in the "public" folder. Write the path WITHOUT "/public".
  image: string
}

const slides: Slide[] = [
  {
    badge: "Community Marketplace",
    icon: Store,
    title: "Don't let it sit.",
    highlight: "Becha dao!",
    text: "Turn the things you no longer use into cash. Post an ad and reach buyers in your own community.",
    cta: "Start Selling",
    href: "/register",
    image: "/refrigerator-1721613877687-c9099b698faa.avif",
  },
  {
    badge: "Mobiles & Gadgets",
    icon: Smartphone,
    title: "A new phone,",
    highlight: "without the new price",
    text: "Browse pre-owned phones and gadgets, and check them in person before you pay.",
    cta: "Browse Mobiles",
    href: "/listings?category=mobiles",
    image: "/gadgets-1515940175183-6798529cb860.avif",
  },
  {
    badge: "Home & Furniture",
    icon: Sofa,
    title: "Furnish your home",
    highlight: "for much less",
    text: "Find beds, tables and sofas from neighbours who are moving or upgrading.",
    cta: "Shop Furniture",
    href: "/listings?category=furniture",
    image: "/furniture-1687075196943-8e5bf699c760.avif",
  },
  {
    badge: "Bikes & Vehicles",
    icon: Bike,
    title: "Your next ride",
    highlight: "is around the corner",
    text: "Explore bicycles and motorbikes listed by sellers near you.",
    cta: "Find a Ride",
    href: "/listings?category=vehicles",
    image: "/bicycle-1793015845600-b28177e054c2.avif",
  },
  {
    badge: "Books & Study",
    icon: BookOpen,
    title: "Pass the story",
    highlight: "to the next reader",
    text: "Buy and sell textbooks, novels and study guides at student-friendly prices.",
    cta: "Explore Books",
    href: "/listings?category=books",
    image: "/books-1758726535099-5b7ff51bcc55.avif",
  },
]

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
}
const rise: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
}

const DURATION = 6000
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function subscribeToReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener("change", callback)
  return () => mediaQuery.removeEventListener("change", callback)
}

function getReducedMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

const arrowClass =
  "absolute top-1/2 hidden size-14 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/30 text-white transition-colors hover:border-[#48CAE4] hover:text-[#48CAE4] md:grid"

export function HeroSlider() {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionPreference,
    () => false
  )
  const [playingOverride, setPlayingOverride] = useState<boolean | null>(null)
  const playing = playingOverride ?? !prefersReducedMotion
  const [paused, setPaused] = useState(false) // hover or keyboard focus

  useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect).on("reInit", onSelect)
    return () => {
      api.off("select", onSelect).off("reInit", onSelect)
    }
  }, [api])

  useEffect(() => {
    if (!api || !playing || paused) return
    const id = setTimeout(() => api.scrollNext(), DURATION)
    return () => clearTimeout(id)
  }, [api, playing, paused, current])

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Featured categories"
        className="relative bg-[#03161D]"
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <Carousel setApi={setApi} opts={{ loop: true }}>
          <CarouselContent className="ml-0">
            {slides.map((slide, i) => {
              const Icon = slide.icon
              const Heading = i === 0 ? "h1" : "h2"
              const active = i === current

              return (
                <CarouselItem
                  key={slide.badge}
                  aria-label={`${i + 1} of ${slides.length}`}
                  inert={!active}
                  className="pl-0"
                >
                  <div className="relative flex min-h-[calc(100svh-9rem)] items-center overflow-hidden bg-[#03161D] py-20 text-white md:min-h-[calc(100svh-5rem)]">
                    {/* Background photo with a slow zoom */}
                    <motion.div
                      aria-hidden
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ backgroundImage: `url("${slide.image}")` }}
                      initial={{ scale: 1.12 }}
                      animate={{ scale: active ? 1 : 1.12 }}
                      transition={{ duration: 6, ease: "easeOut" }}
                    />
                    {/* Dark overlays keep the text readable on any photo */}
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-linear-to-r from-[#03161D] via-[#03161D]/80 to-[#03161D]/40"
                    />

                    <div className="relative mx-auto w-full max-w-[95rem] px-6 md:px-28 min-[1720px]:px-8">
                      <motion.div
                        className="max-w-4xl"
                        variants={stagger}
                        initial="hidden"
                        animate={active ? "show" : "hidden"}
                      >
                        <motion.span
                          variants={rise}
                          className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md md:text-base"
                        >
                          <Icon
                            className="size-4 text-[#48CAE4]"
                            aria-hidden
                          />
                          {slide.badge}
                          <span
                            aria-hidden
                            className="size-2 animate-pulse rounded-full bg-[#48CAE4]"
                          />
                        </motion.span>

                        <motion.div variants={rise}>
                          <Heading className="mt-8 text-4xl leading-[1.15] font-bold tracking-tight md:text-6xl xl:text-7xl">
                            {slide.title}
                            <span className="block bg-linear-to-r from-[#48CAE4] to-[#ADE8F4] bg-clip-text pb-1 text-transparent">
                              {slide.highlight}
                            </span>
                          </Heading>
                        </motion.div>

                        <motion.p
                          variants={rise}
                          className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80 md:text-2xl"
                        >
                          {slide.text}
                        </motion.p>

                        <motion.div
                          variants={rise}
                          className="mt-10 flex flex-wrap gap-5"
                        >
                          <Link
                            href={slide.href}
                            className="group inline-flex h-14 items-center gap-4 rounded-2xl bg-linear-to-r from-[#48CAE4] to-[#90E0EF] px-10 font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110"
                          >
                            {slide.cta}
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                          </Link>
                          <Link
                            href="/listings"
                            className="inline-flex h-14 items-center rounded-2xl border border-white/20 bg-white/10 px-10 font-semibold backdrop-blur-md transition-colors hover:bg-white/20"
                          >
                            Browse Listings
                          </Link>
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                </CarouselItem>
              )
            })}
          </CarouselContent>
        </Carousel>

        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => api?.scrollPrev()}
          className={cn(arrowClass, "left-4 xl:left-8")}
        >
          <ChevronLeft className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => api?.scrollNext()}
          className={cn(arrowClass, "right-4 xl:right-8")}
        >
          <ChevronRight className="size-5" />
        </button>

        {/* Dots and pause */}
        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-2">
          {slides.map((slide, i) => (
            <button
              key={slide.badge}
              type="button"
              aria-label={`Show slide ${i + 1}: ${slide.badge}`}
              aria-current={i === current}
              onClick={() => api?.scrollTo(i)}
              className={cn(
                "h-2 cursor-pointer rounded-full transition-all",
                i === current ? "w-8 bg-[#48CAE4]" : "w-2 bg-white/40"
              )}
            />
          ))}
          <button
            type="button"
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            onClick={() => setPlayingOverride(!playing)}
            className="ml-3 grid size-8 cursor-pointer place-items-center rounded-full border border-white/20 text-white hover:bg-white/15"
          >
            {playing ? (
              <Pause className="size-3" />
            ) : (
              <Play className="size-3" />
            )}
          </button>
        </div>
      </section>
    </MotionConfig>
  )
}