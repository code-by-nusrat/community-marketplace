import type { ReactNode } from "react"

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { DashboardSidebar } from "../components/DashboardSidebar"
import { Navbar } from "@/components/site/Navbar"
import { SuspensionDialog } from "@/components/dashboard/suspension-dialog"

/*
 * The navbar is 81px tall from tablet size up, so the sidebar and the
 * workspace bar start below it. On phones the navbar is taller (it has a
 * search row), so the workspace bar scrolls with the page there.
 */
export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div>
      <SuspensionDialog />
      <Navbar />

      <SidebarProvider className="min-h-[calc(100svh-81px)]">
        <DashboardSidebar />
        
        <SidebarInset className="min-w-0 bg-[#F5FAFC]">
          
            <SidebarTrigger className="shrink-0 text-[#00171F] hover:bg-[#E8F8FC]" />

           
          

          <main className="min-w-0 flex-1 p-3 sm:p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}