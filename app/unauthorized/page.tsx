import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F6FAFB] px-6 py-16">
      <div className="max-w-lg text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#D97706]">ACCESS DENIED</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#00252D]">Unauthorized<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">You don’t have permission to view this page. If you think this is a mistake, sign in with the right account or contact support.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button render={<Link href="/login" />} className="rounded-xl bg-[#002F39] text-white hover:bg-[#004653]">Sign in</Button>
          <Button render={<Link href="/" />} variant="outline" className="rounded-xl border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]">Go home</Button>
        </div>
      </div>
    </main>
  );
}
