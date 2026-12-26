import type { Metadata } from "next"
import "./globals.css"
import { Geist } from "next/font/google"
import { cn } from "@/lib/utils"
import ToastProvider from "@/components/ToastProvider"
import AIChatButton from "@/components/ai/AIChatButton"
import { WishlistSync } from "@/components/marketplace/wishlist-button"
import ConditionalAIChatButton from "./components/ConditionalAIChatButton"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "Bechedaw — Community Marketplace",
  description: "Buy and sell within your community.",
}

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full antialiased", "font-sans", geist.variable)}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <WishlistSync />
        <ConditionalAIChatButton />
        <ToastProvider />
      </body>
    </html>
  )
}


