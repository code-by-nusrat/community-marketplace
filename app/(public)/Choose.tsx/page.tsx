"use client"

import { motion } from "framer-motion"
import { BadgeCheck, Bot, ClipboardCheck, CreditCard, Star } from "lucide-react"

const benefits = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller is approved by an admin before they can list." },
  { icon: ClipboardCheck, title: "Moderated Listings", text: "Listings are reviewed first, so you see genuine products." },
  { icon: CreditCard, title: "Secure Payments", text: "Pay online through a trusted gateway, verified on our server." },
  { icon: Star, title: "Community Reviews", text: "Real buyer ratings build a trust score for each seller." },
  { icon: Bot, title: "AI Shopping Assistant", text: "Describe what you need and get matches from real listings." },
]

export function WhyChoose() {
  return (
    <section id="why-us" className="bg-[#F4FBFD] px-6 py-24 md:px-8">
      <div className="mx-auto flex max-w-[75rem] flex-wrap gap-14">
        <div className="min-w-0 flex-[1_1_21rem] lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-bold tracking-[0.14em] text-[#0A6A83] uppercase">Why us</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-[#03161D] md:text-5xl">
            Why choose Bechedaw.com?
          </h2>
          <p className="mt-4 text-lg text-[#2F4F58]">
            A trusted, organized place to buy and sell pre-owned goods, without the chaos of social media groups.
          </p>
          <motion.span
            initial={{ rotate: -8, scale: 0.8, opacity: 0 }}
            whileInView={{ rotate: -3, scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
            className="mt-7 inline-block rounded-full bg-[#FFC857] px-[18px] py-2.5 font-bold text-[#03161D]"
          >
            Becha dao!
          </motion.span>
        </div>

        <ul className="min-w-0 flex-[1.6_1_27rem]">
          {benefits.map(({ icon: Icon, title, text }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="group flex items-start gap-5 border-b-[1.5px] border-dashed border-[#BFE7F1] py-6"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-[#48CAE4] bg-white text-[#0A6A83] transition-all group-hover:scale-110 group-hover:bg-[#48CAE4] group-hover:text-[#03161D]">
                <Icon className="size-[26px]" aria-hidden />
              </span>
              <div className="min-w-0">
                <h3 className="text-[22px] font-bold text-[#03161D] transition-transform group-hover:translate-x-1">{title}</h3>
                <p className="mt-1.5 text-base text-[#2F4F58]">{text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
export default WhyChoose;

