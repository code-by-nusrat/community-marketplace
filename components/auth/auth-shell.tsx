import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import {
  Book,
  BookOpen,
  Camera,
  Coffee,
  CookingPot,
  Headphones,
  Laptop,
  Library,
  Smartphone,
  Tag,
  Utensils,
  Watch,
} from "lucide-react"

// Left side: gadgets and utensils. Right side: books and more.
const floaters = [
  { icon: Smartphone, spot: "top-[6%] left-[4%]", move: "float", time: "7s" },
  { icon: Utensils, spot: "top-[21%] left-[13%]", move: "swing", time: "5s" },
  { icon: Headphones, spot: "top-[39%] left-[3%]", move: "float", time: "9s" },
  { icon: CookingPot, spot: "top-[56%] left-[12%]", move: "swing", time: "6s" },
  { icon: Laptop, spot: "top-[72%] left-[4%]", move: "float", time: "8s" },
  { icon: Watch, spot: "top-[87%] left-[13%]", move: "swing", time: "7s" },
  { icon: BookOpen, spot: "top-[6%] right-[12%]", move: "swing", time: "6s" },
  { icon: Camera, spot: "top-[21%] right-[4%]", move: "float", time: "8s" },
  { icon: Book, spot: "top-[39%] right-[13%]", move: "float", time: "7s" },
  { icon: Coffee, spot: "top-[56%] right-[3%]", move: "swing", time: "5s" },
  { icon: Library, spot: "top-[72%] right-[12%]", move: "float", time: "9s" },
  { icon: Utensils, spot: "top-[87%] right-[4%]", move: "swing", time: "6s" },
]

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  headline?: string // no longer shown
  highlight?: string // no longer shown
  children: React.ReactNode
}) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-linear-to-br from-[#CAF0F8] via-white to-[#90E0EF] px-5 py-12">
      <style>{`
        @keyframes drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, -40px) scale(1.2); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(-8deg); }
          50% { transform: translateY(-28px) rotate(8deg); }
        }
        @keyframes swing {
          0%, 100% { transform: translateX(-12px) rotate(10deg); }
          50% { transform: translateX(12px) rotate(-10deg); }
        }
      `}</style>

      {/* Animated background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-[#48CAE4]/50 blur-3xl motion-safe:animate-[drift_12s_ease-in-out_infinite]" />
        <div className="absolute -right-24 -bottom-24 size-[28rem] rounded-full bg-[#0096C7]/40 blur-3xl motion-safe:animate-[drift_16s_ease-in-out_infinite_reverse]" />
        {floaters.map(({ icon: Icon, spot, move, time }, i) => (
          <Card
            key={spot}
            className={`absolute hidden size-14 items-center justify-center rounded-2xl rounded-tr-none border-0 bg-white/80 p-0 text-[#0E7C99] shadow-lg motion-reduce:!animate-none lg:flex ${spot}`}
            style={{ animation: `${move} ${time} ease-in-out ${-i}s infinite` }}
          >
            <Icon className="size-7" />
          </Card>
        ))}
      </div>

      <Card className="relative w-full max-w-2xl rounded-3xl border-2 border-[#48CAE4]/50 bg-background/90 py-6 shadow-xl backdrop-blur-md sm:py-8">
        <CardContent className="px-6 sm:px-8">
          <Link href="/" className="mb-8 flex w-fit items-center gap-2.5">
            <span className="grid size-10 -rotate-6 place-items-center rounded-xl rounded-tr-none bg-[#48CAE4] text-[#03161D]">
              <Tag className="size-5" aria-hidden />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              Bechedaw<span className="text-[#0E7C99]">.com</span>
            </span>
          </Link>
          <h1 className="w-fit bg-linear-to-r from-[#03045E] to-[#0096C7] bg-clip-text text-3xl font-extrabold tracking-tight text-transparent">
            {title}
          </h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </CardContent>
      </Card>
    </main>
  )
}