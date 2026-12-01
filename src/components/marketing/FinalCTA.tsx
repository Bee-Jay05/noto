
import Link from "next/link"
import {
  ArrowUpRight,
  Sparkles,
  Star,
} from "lucide-react"

export default function FinalCTA() {
  return (
    <section className="bg-[#FEF9F6] px-6 py-20 sm:py-28">
      <div className="relative mx-auto max-w-[1300px] overflow-hidden rounded-[32px] bg-[#AFC3F5] px-7 py-20 text-center shadow-[0_20px_60px_rgba(107,137,205,0.13)] sm:px-12 sm:py-28">

        {/* Decorative elements */}
        <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full border border-white/20" />
        <div className="pointer-events-none absolute -left-10 -top-14 h-52 w-52 rounded-full border border-white/20" />

        <div className="pointer-events-none absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-white/15 blur-3xl" />

        <Sparkles
          size={42}
          className="absolute left-[12%] top-[18%] rotate-12 text-white/40"
        />

        <Star
          size={65}
          strokeWidth={1}
          className="absolute bottom-[12%] right-[12%] rotate-12 text-white/40"
        />

        {/* Content */}
        <div className="relative z-10 mx-auto max-w-[700px]">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/25 px-4 py-2 text-xs font-semibold text-[#33466F] backdrop-blur-sm">
            <Sparkles size={14} />
            YOUR NEXT CHAPTER STARTS HERE
          </div>

          <h2 className="text-4xl font-bold leading-[1.13] tracking-[-2px] text-[#202B40] sm:text-5xl lg:text-[62px]">
            Ready to make room for your thoughts?
          </h2>

          <p className="mx-auto mt-6 max-w-[510px] text-sm leading-7 text-[#435579] sm:text-base sm:leading-8">
            Your ideas, plans, random thoughts and everything
            in between deserve a home. Give them one with Noted.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-[#293957] shadow-[0_8px_20px_rgba(55,75,120,0.12)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(55,75,120,0.2)]"
            >
              Get started for free
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>

          <p className="mt-5 text-xs font-medium text-[#52668E]">
            No complicated setup. Just a better place for your thoughts.
          </p>

        </div>
      </div>
    </section>
  )
}
