'use client'

import { useNotesStore } from "@/store/notesStore"
import Sidebar from "@/components/layout/sidebar/Sidebar"
import TopNav from "@/components/layout/TopNav"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const isFocusMode = useNotesStore((s) => s.isFocusMode)

  return (
    <div className="flex h-screen overflow-hidden">
      {!isFocusMode && <Sidebar />}

      <div className="flex flex-col flex-1 overflow-hidden">
        {!isFocusMode && <TopNav />}

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}