import Link from "next/link"
import { ShoppingBag, Store } from "lucide-react"

import { AuthShell } from "@/components/auth/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const roles = [
  { value: "user", label: "I want to Buy", note: "Active immediately", icon: ShoppingBag },
  { value: "seller", label: "I want to Sell", note: "Needs admin approval", icon: Store },
]

const inputClass =
  "h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40"

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join your community marketplace."
      headline="Buy it. Sell it."
      highlight="Becha dao!"
    >
      <form className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Choose your role</legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, label, note, icon: Icon }) => (
              <label
                key={value}
                className="cursor-pointer rounded-2xl rounded-tr-none border-2 p-4 transition-colors hover:border-[#90E0EF] has-checked:border-[#48CAE4] has-checked:bg-linear-to-br has-checked:from-[#CAF0F8] has-checked:to-white has-focus-visible:ring-2 has-focus-visible:ring-[#48CAE4]"
              >
                <input type="radio" name="role" value={value} defaultChecked={value === "user"} className="sr-only" />
                <Icon className="size-6 text-[#0E7C99]" aria-hidden />
                <span className="mt-3 block text-sm font-bold">{label}</span>
                <span className="block text-xs text-muted-foreground">{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" placeholder="Your name" className={inputClass} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" aria-describedby="password-hint" placeholder="Create a password" className={inputClass} />
          <p id="password-hint" className="text-xs text-muted-foreground">
            At least 6 characters, with one uppercase and one lowercase letter.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="image">Profile image</Label>
          <Input id="image" name="image" type="file" accept="image/*" className="h-12 cursor-pointer rounded-xl border-dashed border-[#48CAE4] py-2.5 file:mr-3" />
        </div>

        {/* UI only: change to type="submit" when you add logic */}
        <Button type="button" className="h-12 w-full rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#0E7C99] hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}