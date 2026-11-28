import type { Metadata } from "next"
import "./globals.css"
import { cn } from "@/lib/utils"
import { Sora, Inter, Poppins } from "next/font/google"
import { Providers } from "./providers"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
})

export const metadata: Metadata = {
  title: "Noted — A little more clarity. A lot less clutter.",
  description:
    "Capture ideas, organize your notes, and bring all your thoughts together in one beautifully simple workspace.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={cn("h-full", poppins.className)}>
      <body className="min-h-screen bg-[#FEF9F6] antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}