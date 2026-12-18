
import type { ReactNode } from "react"

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/DashboardSidebar"


export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <SidebarProvider>
      <DashboardSidebar />

      <SidebarInset className="min-h-screen bg-[#F5FAFC]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-[#E2EDF1] bg-white/90 px-5 backdrop-blur-md">
          <SidebarTrigger className="text-[#00171F] hover:bg-[#E8F8FC]" />

          <div>
            <h1 className="text-sm font-bold text-[#00171F]">
              Bechedaw Workspace
            </h1>
            <p className="text-xs text-slate-500">
              Manage your marketplace activities
            </p>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
