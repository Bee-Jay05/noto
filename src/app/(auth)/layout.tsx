// app/(auth)/layout.tsx
//
// Two-column shell: left = form content (children), right = dark slideshow panel.
// The right panel is hidden below lg so mobile gets the full-width form.
// AuthSlideshow is a Client Component — importing it here is valid since
// Server Components can render Client Components as leaves.

import type { Metadata } from 'next'
import AuthSlideshow from './_components/AuthSlideshow'

import { Inter } from 'next/font/google'

export const inter = Inter({
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: {
    template: '%s — Notevo',
    default: 'Notevo',
  },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`h-screen bg-white flex overflow-hidden ${inter.className}`}>
      {/* ── Left panel: form ───────────────────────────────────────────────── */}
      {/* overflow-y-auto handles edge cases where password requirements or    */}
      {/* errors push content beyond viewport height on smaller screens.       */}
      <div className="w-full lg:w-[46%] h-full flex flex-col overflow-y-auto">
        <div className="flex-1 flex items-center justify-center px-6 py-10">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>
      </div>

      {/* ── Right panel: slideshow (desktop only) ──────────────────────────── */}
      {/* p-3 creates a floating-card gap around the dark panel.               */}
      {/* rounded-3xl gives it a clean inset-card feel against white.          */}
      <div className="hidden lg:block flex-1 p-3">
        <div className="relative w-full h-full bg-[#f5f5f5] rounded-3xl overflow-hidden border border-black/5">
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-black/10" />
          <AuthSlideshow />
        </div>
      </div>
    </div>
  )
}