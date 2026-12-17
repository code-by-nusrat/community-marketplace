
"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Tag, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function SellCTA() {
  const reduceMotion = useReducedMotion()
  const router = useRouter()

  return (
    <section className="relative isolate overflow-hidden px-6 py-24 md:px-8">

      {/* Gradient background */}
      <div className="absolute inset-0 -z-20 bg-linear-to-br from-[#48CAE4] via-[#8DDCEB] to-[#B79CFF]" />

      {/* Animated gradient glow */}
      <motion.div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(120deg,transparent_10%,rgba(255,255,255,0.35)_50%,transparent_90%)] bg-size-[200%_200%]"
        animate={
          reduceMotion
            ? undefined
            : { backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      />

      {/* Decorative glows */}
      <div className="absolute -top-32 -left-24 -z-10 size-96 rounded-full bg-white/40 blur-[100px]" />
      <div className="absolute -right-20 -bottom-32 -z-10 size-96 rounded-full bg-[#FFC857]/40 blur-[100px]" />

      <div className="mx-auto flex max-w-300 flex-wrap items-center gap-14">

        {/* Text content */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="min-w-0 flex-[1.3_1_26rem]"
        >
          <Badge
            variant="secondary"
            className="border border-white/50 bg-white/40 px-4 py-2 text-sm font-bold text-[#03161D] backdrop-blur-md"
          >
            <Sparkles className="mr-2 size-4" />
            SELL SMARTER. EARN MORE.
          </Badge>

          <h2 className="mt-6 text-5xl leading-[1.05] font-extrabold tracking-tight text-[#03161D] md:text-6xl">
            Got something to sell?
          </h2>

          <p className="mt-5 max-w-lg text-xl text-[#0B2A33]">
            Turn things you no longer use into cash. Join as a seller and
            reach buyers in your own community.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Button
              size="lg"
              className="grourouter.push(03161D] px-9 text-base font-bold text-[#48CAE4] shadow-xl hover:-translate-y-1 hover:bg-[#0A2530]"
              onClick={() => (window.location.href = "/register")}
            >
              Start Selling
              <ArrowRight className="ml-2 size-5 transition-transform group-hover:translate-x-1" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="h-14router.push(rder-[#03161D] bg-white/20 px-9 text-base font-bold text-[#03161D] backdrop-blur-sm hover:-translate-y-1 hover:bg-[#03161D] hover:text-white"
              onClick={() => router.push("/listings")}
            >
              Explore Listings
            </Button>
          </div>
        </motion.div>

        {/* Floating card */}
        <div className="flex min-w-0 flex-[1_1_17rem] justify-center">
          <motion.div
            initial={{ rotate: 16, y: -60, opacity: 0 }}
            whileInView={{ rotate: 5, y: 0, opacity: 1 }}
            whileHover={{ rotate: 0, scale: 1.04 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 90, damping: 9 }}
            style={{ transformOrigin: "50% 0" }}
          >
            <Card className="relative w-72 rounded-[28px_6px_28px_28px] border-white/70 bg-white/90 pt-10 shadow-2xl shadow-[#03161D]/20 backdrop-blur-xl">

              <span className="absolute top-4 left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-[#03161D] bg-[#48CAE4]" />

              <CardContent className="flex flex-col items-center px-7 pb-8 text-center">

                <div className="grid size-[72px] place-items-center rounded-[20px_4px_20px_20px] bg-[#03161D]">
                  <Tag className="size-9 text-[#48CAE4]" />
                </div>

                <h3 className="mt-5 text-3xl font-extrabold text-[#03161D]">
                  Becha dao!
                </h3>

                <p className="mt-1.5 text-[#2F4F58]">
                  Post your first listing
                </p>

              </CardContent>
            </Card>
          </motion.div>
        </div>

      </div>
    </section>
  )
}
