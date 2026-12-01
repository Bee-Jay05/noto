
import Link from "next/link"
import {
  PenTool,
  ArrowUpRight,
  Sparkles,
} from "lucide-react"

const footerGroups = [
  {
    title: "PRODUCT",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#workflow" },
      { label: "Get started", href: "/signup" },
    ],
  },
  {
    title: "ACCOUNT",
    links: [
      { label: "Sign up", href: "/signup" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "EXPLORE",
    links: [
      { label: "About Noted", href: "#about" },
      { label: "Contact", href: "mailto:hello@noted.app" },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-[#EDE9E3] bg-[#FEF9F6]">
      <div className="mx-auto max-w-[1300px] px-6 pb-8 pt-16 lg:px-16">

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">

          {/* Brand */}
          <div className="max-w-[330px]">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#AFC3F5] text-[#283C63] -rotate-6">
                <PenTool size={21} />
              </div>

              <span className="text-2xl font-bold tracking-tight text-[#20283A]">
                Noted<span className="text-[#8FA9E8]">.</span>
              </span>
            </Link>

            <p className="mt-5 text-sm leading-7 text-[#898B94]">
              A little more clarity. A lot less clutter.
              A calmer space for everything on your mind.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-[#8B99B5]">
              <Sparkles size={14} />
              Made for your thoughts.
            </div>
          </div>

          {/* Navigation groups */}
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-[11px] font-bold tracking-[1.5px] text-[#454D5D]">
                {group.title}
              </h3>

              <ul className="mt-6 space-y-4">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1 text-sm text-[#858995] transition-colors hover:text-[#7694DA]"
                    >
                      {link.label}
                      {link.label === "Get started" && (
                        <ArrowUpRight size={13} />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Bottom footer */}
        <div className="mt-16 flex flex-col gap-4 border-t border-[#EDE9E3] pt-7 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-[#A1A1A7]">
            © {new Date().getFullYear()} Noted. All rights reserved.
          </p>

          <Link
            href="/"
            className="text-xs font-medium text-[#A1A1A7] transition-colors hover:text-[#7895D7]"
          >
            Made with intention.
          </Link>

        </div>
      </div>
    </footer>
  )
}
