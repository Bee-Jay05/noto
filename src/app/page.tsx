
import Navbar from "@/components/marketing/Navbar"
import Hero from "@/components/marketing/Hero"
import Features from "@/components/marketing/Features"
import Workflow from "@/components/marketing/Workflow"
import FinalCTA from "@/components/marketing/FinalCTA"
import Footer from "@/components/marketing/Footer"

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#FEF9F6]">
      <Navbar />
      <Hero />
      <Features />
      <Workflow />
      <FinalCTA />
      <Footer />
    </main>
  )
}
