import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F6FAFB] px-6 py-16">
      <div className="max-w-lg text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#149BB5]">404</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#00252D]">Page not found<span className="text-[#45C7DF]">.</span></h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">The page you’re looking for doesn’t exist or may have been moved. You can head back home or browse live listings.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button render={<Link href="/" />} className="rounded-xl bg-[#002F39] text-white hover:bg-[#004653]">Go home</Button>
          <Button render={<Link href="/listings" />} variant="outline" className="rounded-xl border-[#B9E8F0] text-[#087F98] hover:bg-[#EAF9FC]">Browse listings</Button>
        </div>
      </div>
    </main>
  );
}
