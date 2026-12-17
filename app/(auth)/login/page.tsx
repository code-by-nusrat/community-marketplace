import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { FaGoogle } from "react-icons/fa6"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthShell } from "@/components/auth/auth-shell"

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to manage your deals."
      headline="Good deals"
      highlight="are waiting."
    >
      <form className="space-y-5">
        {/* Show messages here: <FormMessage type="error">...</FormMessage> */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="Your password" className="h-12 rounded-xl focus-visible:border-[#48CAE4] focus-visible:ring-[#48CAE4]/40" />
        </div>

        {/* UI only: change to type="submit" when you add logic */}
        <Button type="button" className="h-12 w-full rounded-xl bg-[#48CAE4] font-semibold text-[#03161D] hover:bg-[#90E0EF]">
          Log in <ArrowRight className="size-4" />
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <Button type="button" variant="outline" className="h-12 w-full rounded-xl bg-linear-to-r from-[#0096C7] via-[#48CAE4] to-[#90E0EF] font-semibold text-[#03161D] shadow-lg shadow-[#48CAE4]/30 transition hover:brightness-110">
          <FaGoogle className="size-4" /> Continue with Google
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/register" className="font-semibold text-[#0E7C99] hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}