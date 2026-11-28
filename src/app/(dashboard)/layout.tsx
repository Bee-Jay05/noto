'use client'

import { useNotesStore } from "@/store/notesStore"
import Sidebar from "@/components/layout/sidebar/Sidebar"
import TopNav from "@/components/layout/TopNav"
import { SidebarProvider } from "@/components/ui/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const isFocusMode = useNotesStore((s) => s.isFocusMode)
  const isSidebarOpen = useNotesStore((s) => s.isSidebarOpen)
  const setSidebarOpen = useNotesStore((s) => s.setSidebarOpen)

  return (
    <div className="flex h-screen overflow-hidden">
      <SidebarProvider open={isSidebarOpen} onOpenChange={setSidebarOpen}>
        {!isFocusMode && <Sidebar />}

        <div className="flex flex-col flex-1 overflow-hidden">
          {!isFocusMode && <TopNav />}

          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </SidebarProvider>
      
    </div>
  )
}