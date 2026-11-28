
import Navbar from "@/components/marketing/Navbar"
import Hero from "@/components/marketing/Hero"
import Features from "@/components/marketing/Features"

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#FEF9F6]">
      <Navbar />
      <Hero />
      <Features />
    </main>
  )
}
