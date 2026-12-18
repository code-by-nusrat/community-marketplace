"use client"

import { motion, useReducedMotion } from "framer-motion"
import { PackageCheck, Search, ShieldCheck, UserPlus } from "lucide-react"

import { Card } from "@/components/ui/card"

// bg / border = each card's own color
const steps = [
  { icon: UserPlus, title: "Create your account", text: "Sign up as a Buyer or a Seller in under a minute.", bg: "bg-[#D3F0FA]", border: "border-[#9ADBEF]" },
  { icon: Search, title: "List or browse", text: "Post what you no longer need, or search for a great deal.", bg: "bg-[#FFF0C9]", border: "border-[#FFDB82]" },
  { icon: ShieldCheck, title: "Pay securely", text: "Complete a protected, verified online transaction.", bg: "bg-[#D2F6E6]", border: "border-[#97E3C3]" },
  { icon: PackageCheck, title: "Receive and review", text: "Get your product, then rate the seller to help others.", bg: "bg-[#E7DEFF]", border: "border-[#C5B2FF]" },
]

export function HowItWorks() {
  const still = useReducedMotion()

  return (
    <section id="how-it-works" className="relative overflow-hidden bg-[#EAF8FC] px-6 py-24 md:px-8">
      {/* animated background: drifting dots, then soft colour glows */}
      <motion.div
        aria-hidden
        className="absolute inset-0 opacity-60 [background-image:radial-gradient(#48CAE4_1.5px,transparent_1.5px)] [background-size:28px_28px]"
        animate={still ? undefined : { backgroundPosition: ["0px 0px", "28px 28px"] }}
        transition={{ duration: 3, ease: "linear", repeat: Infinity }}
      />
      <motion.span
        aria-hidden
        className="absolute -top-24 -left-24 size-[26rem] rounded-full bg-[#48CAE4]/35 blur-3xl"
        animate={still ? undefined : { x: [0, 80, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
      />
      <motion.span
        aria-hidden
        className="absolute -right-24 bottom-0 size-[24rem] rounded-full bg-[#FFC857]/35 blur-3xl"
        animate={still ? undefined : { x: [0, -70, 0], y: [0, -60, 0], scale: [1, 1.25, 1] }}
        transition={{ duration: 17, ease: "easeInOut", repeat: Infinity }}
      />
      <motion.span
        aria-hidden
        className="absolute top-1/3 left-1/2 size-80 rounded-full bg-[#B79CFF]/25 blur-3xl"
        animate={still ? undefined : { x: [0, -90, 60, 0], y: [0, 40, -30, 0] }}
        transition={{ duration: 20, ease: "easeInOut", repeat: Infinity }}
      />

      <div className="relative mx-auto max-w-[75rem]">
        <div className="max-w-2xl">
          <p className="text-sm font-bold tracking-[0.14em] text-[#0A6A83] uppercase">How it works</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-[#03161D] md:text-5xl">
            Four steps from sign-up to review
          </h2>
          <p className="mt-4 text-lg text-[#2F4F58]">
            Buying or selling, the path is the same: simple, protected and easy to follow.
          </p>
        </div>

        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text, bg, border }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              <Card className={`group relative h-full gap-0 rounded-3xl border-[1.5px] px-7 py-8 shadow-none transition-all hover:-translate-y-2 hover:shadow-xl hover:shadow-[#03161D]/10 ${bg} ${border}`}>
                <span aria-hidden className="absolute top-[18px] right-[18px] size-2.5 rounded-full border-[1.5px] border-[#03161D]/25 bg-white/70" />
                <span className="grid size-16 place-items-center rounded-[18px_4px_18px_18px] bg-[#03161D] transition-transform group-hover:-rotate-6">
                  <Icon className="size-7 text-[#48CAE4]" aria-hidden />
                </span>
                <span className="mt-6 w-fit rounded-full bg-white/80 px-3 py-1 text-xs font-bold tracking-wider text-[#03161D]">
                  STEP {i + 1}
                </span>
                <h3 className="mt-3 text-[22px] leading-tight font-bold text-[#03161D]">{title}</h3>
                <p className="mt-2 text-base text-[#2F4F58]">{text}</p>
              </Card>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
export default HowItWorks;

