
import Image from "next/image"
import {
  LayoutGrid,
  Pencil,
  Sparkles,
  Search,
  Tags,
  CheckCircle2,
  ArrowUpRight,
  Layers3,
  Command,
} from "lucide-react"

const features = [
  {
    number: "01",
    title: "Your space, your way.",
    description:
      "Switch between list and board views. Keep your notes organized in the way that makes sense to you.",
    icon: LayoutGrid,
    color: "bg-[#B7C9F3]",
    iconColor: "text-[#344A78]",
    decoration: "bg-[#A2B9EC]",
  },
  {
    number: "02",
    title: "Writing without friction.",
    description:
      "A rich-text editor that gives your ideas room to breathe. Write, format, structure and express yourself.",
    icon: Pencil,
    color: "bg-[#F8E59A]",
    iconColor: "text-[#786025]",
    decoration: "bg-[#F1D978]",
  },
  {
    number: "03",
    title: "A little help from AI.",
    description:
      "Summarize long notes, discover relevant tags and get assistance when you need a fresh perspective.",
    icon: Sparkles,
    color: "bg-[#A9DDF0]",
    iconColor: "text-[#315D72]",
    decoration: "bg-[#8CCCE5]",
  },
]

const benefits = [
  {
    icon: Layers3,
    title: "Organize without overthinking",
    description: "Use tags and flexible views to keep your notes in order.",
    color: "bg-[#DDE8FF]",
    iconColor: "text-[#6385D1]",
  },
  {
    icon: Search,
    title: "Find things in seconds",
    description: "Search your notes and get back to what matters.",
    color: "bg-[#FBECC0]",
    iconColor: "text-[#A78632]",
  },
  {
    icon: Tags,
    title: "Give every thought a place",
    description: "Connect your notes with tags that make sense to you.",
    color: "bg-[#D9F0E7]",
    iconColor: "text-[#5A9A7C]",
  },
]

export default function Features() {
  return (
    <>
      {/* SECTION 02: FEATURE CARDS */}
      <section
        id="features"
        className="relative overflow-hidden bg-[#F1F3F8] py-24 sm:py-32"
      >
        <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-[#C8D6FA]/30 blur-[100px]" />

        <div className="relative mx-auto max-w-[1300px] px-6 lg:px-16">

          {/* Section heading */}
          <div className="mx-auto mb-16 max-w-[700px] text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DCE3F2] bg-white/80 px-4 py-2 text-xs font-semibold text-[#667CA9]">
              <Sparkles size={14} />
              THE NOTED EXPERIENCE
            </div>

            <h2 className="text-4xl font-bold tracking-[-2px] text-[#20283A] sm:text-5xl lg:text-[58px]">
              Not just another
              <span className="block text-[#8DA8E8]">
                notepad.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-[550px] text-base leading-8 text-[#858B98] sm:text-lg">
              Everything you need to organize your thoughts,
              capture your ideas and make room for what matters.
            </p>
          </div>

          {/* Feature cards */}
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <article
                  key={feature.number}
                  className="group relative overflow-hidden rounded-[26px] border border-white/80 bg-white p-7 shadow-[0_8px_35px_rgba(41,54,82,0.035)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(41,54,82,0.09)] sm:p-8"
                >
                  {/* Decorative circle */}
                  <div
                    className={`absolute -right-12 -top-12 h-40 w-40 rounded-full ${feature.decoration} opacity-25 blur-2xl transition-transform duration-500 group-hover:scale-150`}
                  />

                  <div className="relative flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${feature.color} ${feature.iconColor} transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110`}
                    >
                      <Icon size={23} strokeWidth={2} />
                    </div>

                    <span className="text-xs font-semibold tracking-widest text-[#B4B9C4]">
                      {feature.number}
                    </span>
                  </div>

                  <div className="relative mt-12">
                    <h3 className="text-xl font-bold tracking-tight text-[#283145] sm:text-2xl">
                      {feature.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#858B98]">
                      {feature.description}
                    </p>
                  </div>

                  <div className="relative mt-9 flex items-center justify-between border-t border-[#F0F0F2] pt-5">
                    <span className="text-xs font-semibold text-[#8991A0]">
                      MADE FOR YOUR FLOW
                    </span>

                    <ArrowUpRight
                      size={18}
                      className="text-[#9BAEDC] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </div>
                </article>
              )
            })}
          </div>

          {/* Bottom statement */}
          <div className="mt-12 flex flex-col items-center justify-center gap-3 text-center sm:flex-row">
            <div className="flex -space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F1F3F8] bg-[#B7C9F3]">
                <Pencil size={13} className="text-[#344A78]" />
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F1F3F8] bg-[#F8E59A]">
                <Tags size={13} className="text-[#786025]" />
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F1F3F8] bg-[#A9DDF0]">
                <Sparkles size={13} className="text-[#315D72]" />
              </div>
            </div>

            <p className="text-sm text-[#858B98]">
              Less managing your notes. More making them matter.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 03: THE WAY YOUR MIND WORKS */}
      <section
        id="about"
        className="relative overflow-hidden bg-[#FEF9F6] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-[1300px] px-6 lg:px-16">
          <div className="grid items-center gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">

            {/* LEFT: Copy */}
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#EAE4D9] bg-white px-4 py-2 text-xs font-semibold text-[#9B875B]">
                <Command size={14} />
                YOUR MIND, YOUR RULES
              </div>

              <h2 className="max-w-[520px] text-4xl font-bold leading-[1.13] tracking-[-2px] text-[#20283A] sm:text-5xl lg:text-[56px]">
                Designed for the way your mind
                <span className="text-[#91A9E5]"> actually works.</span>
              </h2>

              <p className="mt-7 max-w-[470px] text-base leading-8 text-[#85858B]">
                Not every thought needs a folder. Not every
                idea needs a plan. Noted gives you the freedom
                to capture everything and figure it out later.
              </p>

              <div className="mt-10 space-y-7">
                {benefits.map((benefit) => {
                  const Icon = benefit.icon

                  return (
                    <div key={benefit.title} className="group flex gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${benefit.color} transition-transform duration-300 group-hover:rotate-[-6deg]`}
                      >
                        <Icon
                          size={21}
                          className={benefit.iconColor}
                        />
                      </div>

                      <div>
                        <h3 className="text-[15px] font-bold text-[#30394A]">
                          {benefit.title}
                        </h3>
                        <p className="mt-1.5 max-w-[390px] text-sm leading-6 text-[#90909A]">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-[#7895D7]">
                Make room for your ideas
                <ArrowUpRight size={17} />
              </div>
            </div>

            {/* RIGHT: YOUR IMAGE */}
            <div className="relative mx-auto w-full max-w-[610px]">

              {/* Decorative background */}
              <div className="absolute -inset-5 rotate-3 rounded-[32px] bg-[#F8E58D]" />

              <div className="absolute -inset-3 -rotate-2 rounded-[30px] bg-[#B7C9F3]" />

              {/* Image container */}
              <div className="relative aspect-[5/4] overflow-hidden rounded-[26px] border border-white bg-[#FFF9E9] shadow-[0_25px_65px_rgba(48,57,78,0.12)]">

                {/* REPLACE THIS IMAGE PATH WITH YOUR IMAGE FILE */}
                <Image
                  src="/Gemini_Generated_Image_vz4fqtvz4fqtvz4f.jpeg"
                  alt="Noted illustration showing notes and creative writing"
                  fill
                  priority={false}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />

              </div>

              {/* Floating decorative label */}
              <div className="absolute -bottom-6 -left-5 flex items-center gap-3 rounded-2xl border border-[#EEEAE4] bg-white px-5 py-4 shadow-[0_12px_35px_rgba(40,50,70,0.09)]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5DDFC] text-[#7662AE]">
                  <Sparkles size={20} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#30394A]">
                    Ideas welcome.
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#92929B]">
                    Always room for one more.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  )
}
