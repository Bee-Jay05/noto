
"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Menu, X, ArrowUpRight } from "lucide-react"

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#workflow" },
  { label: "About", href: "#about" },
  { label: "FAQ", href: "#faq" },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#EEEAE5]/70 bg-[#FEF9F6]/90 backdrop-blur-xl">
      <nav className="relative mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4 lg:px-16">

        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label="Noted homepage"
        >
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
        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="group relative py-2 text-[13px] font-medium text-[#626876] transition-colors duration-200 hover:text-[#7898E8]"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 h-[2px] w-0 rounded-full bg-[#AFC3F5] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </div>

        {/* Authentication buttons */}
        <div className="hidden items-center gap-3 sm:flex">
          <Link
            href="/login"
            className="rounded-xl border border-[#E9E6E2] bg-white px-5 py-3 text-[13px] font-semibold text-[#293247] transition-all duration-200 hover:border-[#AFC3F5] hover:bg-[#F9FAFE]"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-xl bg-[#AFC3F5] px-5 py-3 text-[13px] font-semibold text-[#202B40] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#9DB5F0] hover:shadow-md"
          >
            Sign up free
            <ArrowUpRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9E6E2] bg-white text-[#293247] transition-colors hover:bg-[#F1F3F8] sm:hidden"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      <div
        className={`absolute left-0 right-0 top-full border-b border-[#EEEAE5] bg-[#FEF9F6] px-6 shadow-lg transition-all duration-300 sm:hidden ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <div className="mx-auto max-w-[1400px] py-5">

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#555B68] transition-colors hover:bg-[#F1F3F8] hover:text-[#7898E8]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EDE9E3] pt-5">
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="rounded-xl border border-[#E9E6E2] bg-white px-4 py-3 text-center text-sm font-semibold text-[#293247]"
            >
              Log in
            </Link>

            <Link
              href="/signup"
              onClick={() => setIsOpen(false)}
              className="rounded-xl bg-[#AFC3F5] px-4 py-3 text-center text-sm font-semibold text-[#202B40]"
            >
              Sign up free
            </Link>
          </div>

        </div>
      </div>
    </header>
  )
}
