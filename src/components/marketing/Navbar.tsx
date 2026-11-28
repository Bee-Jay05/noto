
import Link from "next/link"
import Image from "next/image"
import { PenTool } from "lucide-react"

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
]

export default function Navbar() {
  return (
    <header className="w-full">
      <nav className="mx-auto flex max-w-350 items-center justify-between px-6 py-6 lg:px-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/Noted-Photoroom.png"
            alt="Noted"
            width={180}
            height={70}
            priority
            className="h-auto w-full max-w-32 object-contain"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[14px] font-medium text-[#555B68] transition-colors hover:text-[#7898E8]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Authentication */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-xl border border-[#E9E6E2] bg-white px-5 py-3 text-sm font-semibold text-[#293247] transition-all hover:border-[#AFC3F5] sm:block"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="rounded-xl bg-[#AFC3F5] px-4 py-3 text-sm font-semibold text-[#202B40] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#9DB5F0] sm:px-6"
          >
            Sign up free
          </Link>
        </div>
      </nav>
    </header>
  )
}
