import Sidebar from "@/components/layout/sidebar/Sidebar"
import TopNav from "@/components/layout/TopNav"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />

      <div className="flex flex-col flex-1 overflow-hidden">
        <TopNav />

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}