'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import Image from 'next/image'

interface Props {
  onNavigate: () => void
}

export default function SidebarLogo({ onNavigate }: Props) {
  return (
    <div className="flex h-16 items-center border-b border-zinc-200/70 px-4">
      <Link
        href="/notes"
        onClick={onNavigate}
        className={`
          group flex h-10 items-center rounded-xl px-1.5
          transition-colors duration-200
          hover:bg-zinc-100/70
          gap-3
        `}
      >
        <motion.div
          className="relative flex h-10 shrink-0 items-center justify-start"
        >
          <Image
            src="/noted_logo_white.png"
            alt="Noted"
            width={180}
            height={70}
            priority
            className="h-auto w-full max-w-32 object-contain"
          />
        </motion.div>
      </Link>
    </div>
  )
}