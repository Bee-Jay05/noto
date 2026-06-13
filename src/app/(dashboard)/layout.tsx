import Sidebar from "@/components/layout/sidebar/Sidebar"
import TopNav from "@/components/layout/TopNav"
import { cn } from "@/lib/utils"
import { Poppins } from "next/font/google"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
})

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex h-screen overflow-hidden", !poppins.variable)}>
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