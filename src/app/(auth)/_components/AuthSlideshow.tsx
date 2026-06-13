'use client'

// app/(auth)/_components/AuthSlideshow.tsx
//
// Dark-panel slideshow that auto-advances every 5 seconds.
// Transition: content fades out + slides up, new content fades in + slides up.
// Uses inline style transitions (not Tailwind animate-in) to keep exit + enter
// animations in sync without adding Framer Motion as a dependency.
//
// Images: place your transparent PNG files at /public/images/auth/slide-{1,2,3}.png
// The transparent background on PNGs renders beautifully on the dark panel.

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

const SLIDE_DURATION_MS = 5000
const TRANSITION_MS = 420

const slides = [
  {
    image: '/slide-1.png',
    title: 'Your ideas deserve better than organized chaos.',
    description:
      'Notevo turns scattered thoughts into clarity.',
  },
  {
    image: '/slide-2.png',
    title: 'Capture brilliance before sleep deletes it.',
    description:
      'Every great idea starts somewhere.',
  },
  {
    image: '/slide-3.png',
    title: 'From chaos to clarity.',
    description:
      'Build your second brain with Notevo.',
  },
]

export default function AuthSlideshow() {
  const [active, setActive]       = useState(0)
  const [visible, setVisible]     = useState(true)

  // Two-phase transition: fade-out the current slide, swap content, fade-in.
  // Using useCallback so the effect dependency is stable across renders.
  const goToSlide = useCallback((index: number) => {
    setVisible(false)
    setTimeout(() => {
      setActive(index)
      setVisible(true)
    }, TRANSITION_MS)
  }, [])

  // Auto-advance. Resets whenever `active` or `goToSlide` changes so manual
  // dot clicks don't cause a double-advance shortly after.
  useEffect(() => {
    const timer = setInterval(() => {
      goToSlide((active + 1) % slides.length)
    }, SLIDE_DURATION_MS)
    return () => clearInterval(timer)
  }, [active, goToSlide])

  const slide = slides[active]

  // Inline transition styles — more precise than Tailwind classes for
  // coordinating enter/exit because we control timing to the millisecond.
  const contentStyle: React.CSSProperties = {
    opacity:    visible ? 1 : 0,
    transform:  visible ? 'translateY(0px)' : 'translateY(14px)',
    transition: `opacity ${TRANSITION_MS}ms ease, transform ${TRANSITION_MS}ms ease`,
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-10 xl:p-14 relative">
      {/* ── Slide content ───────────────────────────────────────────────── */}
      <div style={contentStyle} className="flex flex-col items-center text-center">
        {/* Image — uses next/image for optimization. `fill` + wrapper div for
            responsive sizing. drop-shadow makes transparent PNGs pop on dark bg. */}
        <div className="relative w-[260px] h-[260px] xl:w-[480px] xl:h-[480px] mb-10">
          <Image
            src={slide.image}
            alt={slide.title}
            width={500}
            height={500}
            className="object-contain drop-shadow-[0_20px_60px_rgba(255,255,255,0.06)]"
            priority
          />
        </div>

        <h2 className="font-display text-2xl xl:text-[26px] font-semibold tracking-tight mb-3 leading-tight">
          {slide.title}
        </h2>

        <p className="text-sm xl:text-[15px] text-dark/40 max-w-[280px] leading-relaxed">
          {slide.description}
        </p>
      </div>

      {/* ── Progress bar + dot indicators ──────────────────────────────── */}
      <div className="absolute bottom-10 flex flex-col items-center gap-4 w-full px-10 xl:px-14">
        {/* Progress bar — thin line that fills from left over SLIDE_DURATION_MS */}
        <div className="w-full max-w-[200px] h-px bg-black/10 rounded-full overflow-hidden">
          <div
            key={active} // re-mount to restart animation on slide change
            className="h-full bg-black/40 rounded-full"
            style={{
              animation: `progress ${SLIDE_DURATION_MS}ms linear`,
            }}
          />
        </div>

        {/* Dot navigation */}
        <div className="flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={[
                'h-1.5 rounded-full transition-all duration-500 ease-out',
                i === active
                  ? 'w-6 bg-black'
                  : 'w-1.5 bg-black/20 hover:bg-white/40',
              ].join(' ')}
            />
          ))}
        </div>
      </div>

      {/* Progress bar keyframe — injected once, scoped to this component */}
      <style>{`
        @keyframes progress {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  )
}