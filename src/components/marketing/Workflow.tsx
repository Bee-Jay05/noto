
import {
  Sparkles,
  Pencil,
  Tags,
  Search,
  Check,
  ArrowUpRight,
  Lightbulb,
  FileText,
  ListChecks,
  WandSparkles,
} from "lucide-react"

const miniCards = [
  {
    title: "Capture ideas",
    description: "Get your thoughts out of your head.",
    color: "bg-[#F9E58D]",
    icon: Lightbulb,
  },
  {
    title: "Organize naturally",
    description: "Keep related notes together with tags.",
    color: "bg-[#A9DDF0]",
    icon: Tags,
  },
  {
    title: "Find your notes",
    description: "Search and pick up where you left off.",
    color: "bg-white",
    icon: Search,
  },
  {
    title: "Make them better",
    description: "Use AI to summarize and refine ideas.",
    color: "bg-[#D9EDDC]",
    icon: WandSparkles,
  },
]

export default function Workflow() {
  return (
    <section className="relative overflow-hidden bg-[#F1F3F8] py-28 sm:py-36">
      <div className="mx-auto max-w-[1300px] px-6 lg:px-16">

        <div className="grid items-center gap-20 lg:grid-cols-[1.1fr_0.9fr]">

          {/* LEFT: Layered note cards */}
          <div className="relative mx-auto w-full max-w-[610px]">

            {/* Background glow */}
            <div className="absolute -left-16 top-10 h-64 w-64 rounded-full bg-[#B7C9F3]/40 blur-[90px]" />

            <div className="relative space-y-5">

              {/* Card 1 */}
              <div className="group relative rounded-[20px] border border-[#E5E5E5] bg-white p-6 shadow-[0_12px_35px_rgba(38,50,75,0.055)] transition-transform duration-300 hover:-translate-y-1 sm:p-7">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6ECFC] text-[#6F8FD9]">
                      <Lightbulb size={18} />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-[#283145]">
                        A random thought...
                      </h3>
                      <p className="mt-1 text-[11px] text-[#A2A4AB]">
                        Just now · Personal
                      </p>
                    </div>
                  </div>
                  <Pencil size={17} className="text-[#B5B9C2]" />
                </div>

                <p className="mt-5 max-w-[420px] text-sm leading-7 text-[#858B98]">
                  What if I could put all my ideas in one place,
                  without worrying about organizing everything
                  immediately?
                </p>

                <div className="mt-5 flex gap-2">
                  <span className="rounded-full bg-[#E7ECFA] px-3 py-1.5 text-[10px] font-semibold text-[#617BAF]">
                    Thoughts
                  </span>
                  <span className="rounded-full bg-[#F3F0FA] px-3 py-1.5 text-[10px] font-semibold text-[#8A77AE]">
                    Ideas
                  </span>
                </div>
              </div>

              {/* Card 2 */}
              <div className="relative ml-5 rotate-[-1.2deg] rounded-[20px] border border-[#E9D77F] bg-[#F9E58D] p-6 shadow-[0_14px_30px_rgba(120,100,35,0.09)] transition-transform duration-300 hover:rotate-0 sm:ml-12 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-[#806A29]">
                      <ListChecks size={18} />
                    </div>
                    <h3 className="text-[15px] font-bold text-[#493D20]">
                      Make a plan
                    </h3>
                  </div>
                  <Sparkles size={18} className="text-[#9B8240]" />
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    "Break the idea into steps",
                    "Research and collect resources",
                    "Start putting things together",
                  ].map((item, i) => (
                    <div key={item} className="flex items-center gap-3">
                      <div className={`flex h-5 w-5 items-center justify-center rounded-md ${
                        i === 0
                          ? "bg-[#8A7437]"
                          : "border border-[#A48D4B]"
                      }`}>
                        {i === 0 && <Check size={12} className="text-white" />}
                      </div>
                      <span className={`text-xs ${
                        i === 0
                          ? "text-[#857543] line-through"
                          : "font-medium text-[#65552E]"
                      }`}>
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3 */}
              <div className="relative -ml-1 rotate-[0.8deg] rounded-[20px] border border-[#83C9DF] bg-[#A9DDF0] p-6 shadow-[0_14px_35px_rgba(55,130,160,0.09)] transition-transform duration-300 hover:rotate-0 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-[#376D83]">
                      <FileText size={18} />
                    </div>
                    <h3 className="text-[15px] font-bold text-[#284F60]">
                      Project notes
                    </h3>
                  </div>
                  <ArrowUpRight size={18} className="text-[#477C90]" />
                </div>

                <p className="mt-5 text-sm leading-7 text-[#426E7D]">
                  Ideas are becoming plans. Everything is in one
                  place, ready whenever I need it.
                </p>

                <div className="mt-5 flex gap-2">
                  <span className="rounded-full bg-white/75 px-3 py-1.5 text-[10px] font-semibold text-[#376D83]">
                    Projects
                  </span>
                  <span className="rounded-full bg-white/75 px-3 py-1.5 text-[10px] font-semibold text-[#376D83]">
                    Planning
                  </span>
                </div>
              </div>

              {/* Small floating badge */}
              <div className="absolute -right-3 top-[42%] hidden items-center gap-2 rounded-full border border-white bg-white px-4 py-3 shadow-[0_8px_25px_rgba(40,50,70,0.1)] sm:flex">
                <Sparkles size={15} className="text-[#8DA8E8]" />
                <span className="text-[11px] font-bold text-[#59647B]">
                  Everything connects.
                </span>
              </div>

            </div>
          </div>

          {/* RIGHT: Explanation */}
          <div className="relative">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DDE5F3] bg-white px-4 py-2 text-xs font-semibold text-[#7188B8]">
              <Sparkles size={14} />
              FROM THOUGHT TO ACTION
            </div>

            <h2 className="max-w-[520px] text-4xl font-bold leading-[1.13] tracking-[-2px] text-[#20283A] sm:text-5xl lg:text-[53px]">
              Your notes can go from messy spark to
              <span className="text-[#8DA8E8]">
                {" "}polished plan.
              </span>
            </h2>

            <p className="mt-6 max-w-[470px] text-base leading-8 text-[#858B98]">
              Some thoughts start as a sentence. Others become
              something bigger. Noted gives you a space to
              capture them, shape them and come back to them
              whenever inspiration strikes.
            </p>

            {/* Mini feature cards */}
            <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4">
              {miniCards.map((card) => {
                const Icon = card.icon

                return (
                  <div
                    key={card.title}
                    className={`${card.color} group min-h-[145px] rounded-[18px] border border-black/[0.035] p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-[#414D64] transition-transform group-hover:rotate-[-8deg]">
                      <Icon size={17} />
                    </div>

                    <h3 className="mt-5 text-[13px] font-bold text-[#30394A] sm:text-sm">
                      {card.title}
                    </h3>

                    <p className="mt-2 text-[11px] leading-5 text-[#626B79] sm:text-xs">
                      {card.description}
                    </p>
                  </div>
                )
              })}
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
