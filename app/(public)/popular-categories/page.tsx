"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Armchair,
  ArrowRight,
  Bike,
  BookOpen,
  Refrigerator,
  Shirt,
  Smartphone,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";

import { publicApi, type Category } from "@/lib/dashboard-api";

type CategoryStyle = {
  icon: LucideIcon;
  main: string;
  second: string;
  soft: string;
};

type CategoryCard = {
  id: string;
  name: string;
  href: string;
  style: CategoryStyle;
};

const CATEGORY_STYLES: { keywords: string[]; style: CategoryStyle }[] = [
  { keywords: ["electronics"], style: { icon: Smartphone, main: "#0096C7", second: "#22D3EE", soft: "#E0F7FD" } },
  { keywords: ["furniture"], style: { icon: Armchair, main: "#8B5CF6", second: "#A78BFA", soft: "#F1EBFF" } },
  { keywords: ["vehicles", "vehicle"], style: { icon: Bike, main: "#F97316", second: "#FBBF24", soft: "#FFF1DF" } },
  { keywords: ["books", "book"], style: { icon: BookOpen, main: "#059669", second: "#34D399", soft: "#E3F9EF" } },
  { keywords: ["fashion"], style: { icon: Shirt, main: "#DB2777", second: "#F472B6", soft: "#FDE8F3" } },
  { keywords: ["home appliances", "appliances"], style: { icon: Refrigerator, main: "#2563EB", second: "#60A5FA", soft: "#E6EFFF" } },
];

const DEFAULT_STYLE: CategoryStyle = { icon: Sparkles, main: "#0D9488", second: "#2DD4BF", soft: "#E0F8F5" };

const FALLBACK_CATEGORIES = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
  "Home Appliances",
];

function getCategoryStyle(name: string, index: number): CategoryStyle {
  const normalizedName = name.toLowerCase();

  const matched = CATEGORY_STYLES.find(({ keywords }) =>
    keywords.some((keyword) => normalizedName.includes(keyword))
  );

  if (matched) return matched.style;

  const fallbackStyles = [DEFAULT_STYLE, ...CATEGORY_STYLES.slice(1).map((item) => item.style)];

  return fallbackStyles[index % fallbackStyles.length]!;
}

/**
 * Extract categories from common API response structures.
 * Supports:
 * 1. [...]
 * 2. { categories: [...] }
 * 3. { data: [...] }
 * 4. { data: { categories: [...] } }
 * 5. { data: { data: [...] } }
 * 6. { result: { categories: [...] } }
 */
function extractCategories(response: unknown): Category[] {
  if (Array.isArray(response)) {
    return response as Category[];
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const result = response as Record<string, unknown>;

  if (Array.isArray(result.categories)) {
    return result.categories as Category[];
  }

  if (Array.isArray(result.data)) {
    return result.data as Category[];
  }

  if (result.data && typeof result.data === "object") {
    const nested = extractCategories(result.data);
    if (nested.length > 0) return nested;
  }

  if (result.result && typeof result.result === "object") {
    const nested = extractCategories(result.result);
    if (nested.length > 0) return nested;
  }

  return [];
}

function isValidCategory(item: unknown): item is Category {
  if (!item || typeof item !== "object") return false;

  const category = item as Record<string, unknown>;

  return (
    typeof category.name === "string" &&
    category.name.trim().length > 0 &&
    (typeof category._id === "string" ||
      (category._id !== null &&
        typeof category._id === "object" &&
        category._id !== undefined &&
        "toString" in category._id))
  );
}

export function PopularCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const reducedMotion = useReducedMotion();
  const still = Boolean(reducedMotion);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await publicApi.categories();

        console.log("Categories API response:", response);

        const categoryList = extractCategories(response).filter(
          (item) => isValidCategory(item) && item.isActive !== false
        );

        if (!cancelled) {
          setCategories(categoryList);
        }
      } catch (error) {
        console.error("Could not load categories:", error);

        if (!cancelled) {
          setCategories([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  const categoryCards: CategoryCard[] = categories.length
    ? categories.map((category, index) => ({
        id: String(category._id),
        name: category.name,
        href: `/listings?categoryId=${encodeURIComponent(
          String(category._id)
        )}`,
        style: getCategoryStyle(category.name, index),
      }))
    : FALLBACK_CATEGORIES.map((name, index) => ({
        id: name,
        name,
        href: `/listings?category=${encodeURIComponent(
          name.toLowerCase().replace(/\s+/g, "-")
        )}`,
        style: getCategoryStyle(name, index),
      }));

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#DDF6FB] via-white to-[#FFF2DC] px-4 py-16 sm:px-6 lg:px-8">
      {["-left-24 top-24 bg-cyan-300/45", "-right-24 top-1/3 bg-pink-300/45", "left-1/3 bottom-0 bg-amber-300/45"].map((blob, index) => (
        <motion.div
          key={blob}
          aria-hidden
          className={`pointer-events-none absolute h-80 w-80 rounded-full blur-3xl ${blob}`}
          animate={still ? undefined : { x: [0, 80, -60, 0], y: [0, -60, 40, 0], scale: [1, 1.25, 0.9, 1] }}
          transition={{ duration: 10 + index * 2, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.div
          initial={still ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-14 text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#087E91] shadow-sm">
            <Store size={16} />
            The Bechedaw street market
          </div>

          <h2 className="text-3xl font-black tracking-tight text-[#00252D] sm:text-4xl lg:text-5xl">
            Find your next
            <motion.span
              className="block bg-linear-to-r from-[#0096C7] via-pink-500 to-[#0096C7] bg-size-[200%_auto] bg-clip-text text-transparent"
              animate={still ? undefined : { backgroundPosition: ["0% 50%", "200% 50%"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              great discovery
            </motion.span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            Walk down the street, pick a stall and see what your neighbours are selling.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-64 animate-pulse rounded-3xl bg-white/80" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-3">
            {categoryCards.map((category, index) => {
              const { icon: Icon, main, second, soft } = category.style;

              return (
                <motion.div
                  key={category.id}
                  initial={still ? false : { opacity: 0, y: 60, scale: 0.85 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: "spring", stiffness: 140, damping: 13, delay: still ? 0 : (index % 3) * 0.12 }}
                  whileHover={still ? undefined : { y: -10, rotate: index % 2 ? 1.5 : -1.5 }}
                  className="min-w-0"
                >
                  <Link href={category.href} className="group relative flex h-full flex-col">
                    {/* striped awning with a scalloped edge */}
                    <div
                      aria-hidden
                      className="relative z-10 h-12 rounded-t-3xl shadow-md"
                      style={{ background: `repeating-linear-gradient(90deg, ${main} 0 28px, ${second} 28px 56px)` }}
                    />
                    <div aria-hidden className="relative z-10 -mt-px flex overflow-hidden">
                      {Array.from({ length: 24 }).map((_, scallop) => (
                        <span key={scallop} className="h-3.5 w-7 shrink-0 rounded-b-full" style={{ backgroundColor: scallop % 2 ? second : main }} />
                      ))}
                    </div>

                    <div
                      className="relative -mt-3.5 flex flex-1 flex-col items-center overflow-hidden rounded-b-3xl px-4 pt-10 pb-5 text-center shadow-lg transition-shadow group-hover:shadow-2xl"
                      style={{ backgroundColor: soft }}
                    >
                      <motion.span
                        aria-hidden
                        className="absolute top-14 h-32 w-32 rounded-full border-4 border-dashed opacity-40"
                        style={{ borderColor: main }}
                        animate={still ? undefined : { rotate: 360 }}
                        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                      />

                      <motion.span
                        className="relative mt-2 flex h-24 w-24 items-center justify-center rounded-full text-white shadow-xl"
                        style={{ background: `linear-gradient(140deg, ${main}, ${second})` }}
                        animate={still ? undefined : { y: [0, -14, 0], scaleX: [1.08, 0.96, 1.08], scaleY: [0.92, 1.05, 0.92] }}
                        transition={{ duration: 1.6, delay: index * 0.18, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Icon size={42} strokeWidth={1.8} aria-hidden />
                      </motion.span>

                      <motion.span
                        aria-hidden
                        className="mt-2 h-2 w-16 rounded-full bg-black/10"
                        animate={still ? undefined : { scaleX: [1, 0.6, 1] }}
                        transition={{ duration: 1.6, delay: index * 0.18, repeat: Infinity, ease: "easeInOut" }}
                      />

                      <h3 className="mt-4 text-lg leading-tight font-black wrap-anywhere text-[#00252D] sm:text-2xl">
                        {category.name}
                      </h3>

                      <span
                        className="mt-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white shadow-md sm:text-sm"
                        style={{ backgroundColor: main, marginTop: "1rem" }}
                      >
                        Visit stall
                        <ArrowRight size={15} className="transition-transform group-hover:translate-x-1.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* a delivery bike riding along the road under the stalls */}
        <div aria-hidden className="relative mt-12 h-14">
          <motion.span
            className="absolute bottom-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F97316] text-white shadow-lg"
            initial={{ left: "0%" }}
            animate={still ? undefined : { left: ["0%", "94%"], y: [0, -4, 0, -4, 0] }}
            transition={{
              left: { duration: 9, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
              y: { duration: 0.6, repeat: Infinity },
            }}
          >
            <Bike size={24} />
          </motion.span>
          <span className="absolute inset-x-0 bottom-0 border-t-4 border-dashed border-[#0A7F98]/40" />
        </div>
      </div>
    </section>
  );
}

export default PopularCategories;