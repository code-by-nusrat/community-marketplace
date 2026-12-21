import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Bechedaw",
  description: "How Bechedaw collects, uses and protects your personal information.",
};

const sections = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      "This policy explains what personal information Bechedaw collects, why we collect it, and the choices you have. We only collect what we need to run the marketplace.",
    ],
  },
  {
    id: "collect",
    title: "Information we collect",
    bullets: [
      "Account details: your name, email address and sign-in information.",
      "Seller details: contact information and anything in a seller application.",
      "Activity: listings, orders, reviews, notifications and messages on the platform.",
      "Delivery details: the shipping address you enter when you buy.",
      "Payments: handled by our payment provider. We receive order status, not your full card number.",
      "Technical data: device, browser and basic usage information for security and reliability.",
    ],
  },
  {
    id: "use",
    title: "How we use your information",
    bullets: [
      "To create your account and let you buy and sell.",
      "To process orders, confirm payments and arrange delivery.",
      "To send order updates and important notifications.",
      "To review seller applications and prevent fraud and abuse.",
      "To improve the platform and answer support requests.",
    ],
  },
  {
    id: "sharing",
    title: "Who we share it with",
    paragraphs: ["We do not sell your personal information. We share it only when needed:"],
    bullets: [
      "With the other party in a transaction (a seller sees the buyer's shipping address).",
      "With service providers for payments, hosting and image delivery.",
      "With our AI provider when you chat with the assistant.",
      "With authorities when the law requires it.",
    ],
  },
  {
    id: "storage",
    title: "Cookies and local storage",
    bullets: [
      "Cookies keep you signed in and protect your session.",
      "Your wishlist is stored in your own browser and is cleared if you clear site data.",
      "Blocking cookies may stop features like sign-in from working.",
    ],
  },
  {
    id: "security",
    title: "Retention and security",
    paragraphs: [
      "We keep your information while your account is active and as long as needed for orders, disputes, security and legal duties. We use encrypted connections and access controls, but no system is perfectly secure, so please use a strong, unique password.",
    ],
  },
  {
    id: "rights",
    title: "Your choices and rights",
    bullets: [
      "Access and update your account information at any time.",
      "Ask for a copy of the personal data we hold about you.",
      "Ask us to correct or delete your data, subject to legal and order-record requirements.",
      "Opt out of non-essential notifications.",
    ],
  },
  {
    id: "children",
    title: "Children and changes",
    paragraphs: [
      "Bechedaw is not meant for people under 18 using it on their own. We may update this policy as the platform grows, and we will change the date at the top of this page when we do.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#F6FAFB] via-[#EAF9FC] to-[#FFF8E8]">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#45C7DF]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-[#F59E0B]/15 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#B9E8F0] bg-white/80 px-4 py-2 text-sm font-semibold text-[#087F98] shadow-sm backdrop-blur transition hover:bg-[#EAF9FC]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        {/* Hero */}
        <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#002F39] via-[#00505F] to-[#087F98] px-6 py-10 text-white shadow-[0_25px_60px_-20px_rgba(0,47,57,0.55)] sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#45C7DF]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-[#F59E0B]/25 blur-3xl" />
          <div className="pointer-events-none absolute right-8 top-8 hidden rotate-12 rounded-2xl bg-white/10 p-4 backdrop-blur md:block">
            <ShieldCheck className="h-12 w-12 text-[#FBBF24]" />
          </div>
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-[#B45309]">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#F59E0B]" />
              YOUR DATA, YOUR CALL
            </span>
            <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              Privacy Policy<span className="text-[#FBBF24]">.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              What we collect, why we collect it, and how you stay in control.
            </p>
            <p className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold ring-1 ring-white/20 backdrop-blur">
              Last updated: December 22, 2026
            </p>
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Table of contents */}
          <aside className="hidden lg:block">
            <nav className="sticky top-6 overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-[0_15px_40px_-20px_rgba(0,47,57,0.3)] backdrop-blur">
              <div className="bg-gradient-to-r from-[#002F39] via-[#00505F] to-[#087F98] px-5 py-3 text-sm font-bold text-white">
                On this page
              </div>
              <ol className="space-y-1 p-3">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-[#EAF9FC] hover:text-[#087F98]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8F9FC] text-xs font-bold text-[#087F98]">
                        {i + 1}
                      </span>
                      <span className="truncate">{s.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          {/* Sections */}
          <div className="space-y-5">
            {sections.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                className="scroll-mt-6 rounded-3xl border border-white/80 bg-white/80 p-6 shadow-[0_15px_40px_-20px_rgba(0,47,57,0.25)] backdrop-blur sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white shadow-lg ${
                      i % 2 === 0
                        ? "bg-gradient-to-br from-[#45C7DF] to-[#087F98]"
                        : "bg-gradient-to-br from-[#FBBF24] to-[#D97706]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <h2 className="text-xl font-extrabold tracking-tight text-[#00252D]">{s.title}</h2>
                </div>

                {s.paragraphs?.map((p, idx) => (
                  <p key={idx} className="mt-4 text-sm leading-7 text-slate-600">{p}</p>
                ))}

                {s.bullets && (
                  <ul className="mt-4 space-y-2.5">
                    {s.bullets.map((b, idx) => (
                      <li key={idx} className="flex gap-3 text-sm leading-7 text-slate-600">
                        <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-[#45C7DF] to-[#F59E0B]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Contact */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#002F39] via-[#00505F] to-[#087F98] p-6 text-white shadow-[0_25px_50px_-15px_rgba(0,47,57,0.55)] sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#45C7DF]/30 blur-2xl" />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-2 text-sm font-bold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                      <Mail className="h-4 w-4 text-[#7EE3F5]" />
                    </span>
                    Questions or data requests?
                  </p>
                  <p className="mt-2 text-sm text-white/80">
                    Email{" "}
                    <a href="mailto:support@bechedaw.com" className="font-semibold text-[#FBBF24] underline-offset-4 hover:underline">
                      support@bechedaw.com
                    </a>
                  </p>
                </div>
                <Link
                  href="/terms"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] px-5 text-sm font-bold text-[#00252D] shadow-lg shadow-[#F59E0B]/40 transition hover:-translate-y-0.5"
                >
                  Read Terms of Service <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}