import { FileUp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const steps = [
  { title: "Apply", text: "Send your business details and NID." },
  { title: "Review", text: "An admin checks your application." },
  { title: "Start selling", text: "Once approved, you can create listings." },
]

export default function BecomeSellerPage() {
  return (
    <main>
      <header className="bg-neutral-950 px-5 pt-16 pb-28 text-center text-white">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          Become a <span className="text-orange-500">Seller</span>
        </h1>
        <p className="mt-3 text-white/70">Open your shop on Bechedaw.com.</p>
      </header>

      <div className="mx-auto -mt-16 grid max-w-5xl grid-cols-1 gap-6 px-5 pb-16 lg:grid-cols-[1fr_1.5fr]">
        <ol className="h-fit space-y-6 rounded-3xl border bg-background p-7 shadow-xl">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl rounded-tr-none bg-orange-600 font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h2 className="font-bold">{step.title}</h2>
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <form className="min-w-0 space-y-5 rounded-3xl border bg-background p-7 shadow-xl">
          <div className="space-y-2">
            <Label htmlFor="businessName">Business name</Label>
            <Input id="businessName" name="businessName" placeholder="Your shop name" className="h-12 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="What will you sell?" className="min-h-32 rounded-xl" />
          </div>
          <label className="block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors hover:border-orange-500 hover:bg-orange-50">
            <FileUp className="mx-auto size-8 text-orange-600" aria-hidden />
            <span className="mt-3 block text-sm font-bold">Upload NID or document</span>
            <span className="block text-xs text-muted-foreground">JPG, PNG or PDF</span>
            <input type="file" name="document" accept="image/jpeg,image/png,application/pdf" className="mt-4 block w-full min-w-0 text-sm" />
          </label>

          {/* UI only: change to type="submit" when you add logic */}
          <Button type="button" className="h-12 w-full rounded-xl bg-orange-600 font-semibold text-white hover:bg-orange-700">
            Submit application
          </Button>
        </form>
      </div>
    </main>
  )
}