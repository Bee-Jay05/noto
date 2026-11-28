
import Link from "next/link"
import {
  Sparkles,
  Check,
  Image as ImageIcon,
  Palette,
  Pencil,
  CirclePlay,
  ArrowUpRight,
  ListChecks,
} from "lucide-react"

export default function Hero() {
  return (
    <section className="relative mx-auto flex min-h-172.5 max-w-350 items-center overflow-hidden px-6 py-16 lg:px-16 lg:py-20">
      <div className="grid w-full items-center gap-16 lg:grid-cols-[0.95fr_1.05fr]">

        {/* LEFT: Hero copy */}
        <div className="relative z-10 max-w-145">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#A8D9E9] bg-[#D9F1F8] px-4 py-2.5 text-sm font-semibold text-[#294D61]">
            <Sparkles size={16} />
            Your thoughts, beautifully organized
          </div>

          <h1 className="text-[48px] font-bold leading-[1.08] tracking-[-2.5px] text-[#20283A] sm:text-[60px] lg:text-[72px]">
            A little more clarity.
            <span className="relative mt-1 block text-[#8CA8EA]">
              A lot less clutter.
            </span>
          </h1>

          <p className="mt-7 max-w-[490px] text-[16px] leading-[1.9] text-[#85858B] sm:text-[18px]">
            Your thoughts deserve a space of their own.
            Capture ideas, organize your notes, and get more
            out of everything you write.
          </p>

          {/* CTA buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#AFC3F5] px-7 py-4 text-[15px] font-semibold text-[#202B40] shadow-[0_5px_15px_rgba(145,170,230,0.18)] transition-all hover:-translate-y-1 hover:bg-[#9DB5F0]"
            >
              Start taking notes
              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F9E58D] px-7 py-4 text-[15px] font-semibold text-[#393322] transition-all hover:-translate-y-1 hover:bg-[#F5DD77]"
            >
              <CirclePlay size={19} />
              See how it works
            </a>
          </div>

          <div className="mt-7 flex items-center gap-2 text-xs text-[#A1A0A0]">
            <Check size={14} className="text-[#82B9A0]" />
            A calmer space for everything on your mind.
          </div>
        </div>

        {/* RIGHT: Floating note cards */}
        <div className="relative mx-auto h-[500px] w-full max-w-[570px]">

          {/* Yellow checklist */}
          <div className="absolute left-[2%] top-[12%] z-10 w-[56%] rotate-[-4deg] rounded-[17px] border border-[#EAD578] bg-[#F9E58D] p-6 shadow-[0_14px_30px_rgba(130,110,50,0.12)] sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <ListChecks size={21} className="text-[#5C4C20]" />
              <h3 className="text-[16px] font-bold text-[#393322]">
                Weekend Plans
              </h3>
            </div>

            <div className="space-y-5">
              {[
                { text: "Buy groceries", done: true },
                { text: "Read something new", done: false },
                { text: "Work on my ideas", done: false },
                { text: "Call a friend", done: false },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    item.done
                      ? "border-[#6A5725] bg-[#6A5725]"
                      : "border-[#9B8543] bg-transparent"
                  }`}>
                    {item.done && <Check size={13} className="text-white" />}
                  </div>
                  <span className={`text-[13px] font-medium ${
                    item.done
                      ? "text-[#8C7C4D] line-through"
                      : "text-[#51462B]"
                  }`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-[#DCC96F] pt-4 text-[11px] text-[#89763A]">
              <span>4 tasks</span>
              <span>1 completed</span>
            </div>
          </div>

          {/* Blue inspiration card */}
          <div className="absolute right-[1%] top-[1%] z-20 w-[48%] rotate-[4deg] rounded-[17px] border border-[#83C9DF] bg-[#A9DDF0] p-5 shadow-[0_14px_30px_rgba(65,140,170,0.13)] sm:p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <ImageIcon size={19} className="text-[#28566C]" />
              <h3 className="text-[15px] font-bold text-[#24475B]">
                Inspiration
              </h3>
            </div>

            <div className="flex h-[130px] items-center justify-center rounded-xl border-2 border-dashed border-[#5E9DB5]">
              <Palette size={35} strokeWidth={1.5} className="text-[#427C94]" />
            </div>

            <p className="mt-4 text-[11px] font-medium text-[#47768B]">
              A collection of random ideas.
            </p>
          </div>

          {/* White note card */}
          <div className="absolute bottom-[3%] left-[20%] z-30 w-[76%] rotate-[1.5deg] rounded-[17px] border border-[#ECEAE7] bg-white p-6 shadow-[0_16px_35px_rgba(50,50,50,0.10)] sm:p-7">
            <div className="flex items-center gap-3">
              <Pencil size={19} className="text-[#424B5D]" />
              <h3 className="text-[15px] font-bold text-[#252B38]">
                Project Ideas
              </h3>
            </div>

            <div className="mt-6 space-y-3">
              <div className="h-[2px] w-full rounded-full bg-[#EAEAEA]" />
              <div className="h-[2px] w-[90%] rounded-full bg-[#EAEAEA]" />
              <div className="h-[2px] w-[65%] rounded-full bg-[#EAEAEA]" />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#F9E58D] px-3 py-1.5 text-[11px] font-semibold text-[#665421]">
                Ideas
              </span>
              <span className="rounded-full bg-[#A9DDF0] px-3 py-1.5 text-[11px] font-semibold text-[#315F73]">
                Personal
              </span>
              <span className="rounded-full bg-[#E5DDFC] px-3 py-1.5 text-[11px] font-semibold text-[#66518D]">
                Projects
              </span>
            </div>
          </div>

          {/* Small decorative sparkle */}
          <div className="absolute bottom-[5%] right-[0%] z-40 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl bg-[#E5DDFC] text-[#7762B3] shadow-sm">
            <Sparkles size={23} />
          </div>

        </div>
      </div>
    </section>
  )
}
