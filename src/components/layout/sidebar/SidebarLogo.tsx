'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import Image from 'next/image'

interface Props {
  onNavigate: () => void
}

export default function SidebarLogo({ onNavigate }: Props) {
  return (
    <div className="border-b border-zinc-200/70 px-3 py-4">
      <Link
        href="/notes"
        onClick={onNavigate}
        className={`
          group flex items-center rounded-2xl p-2
          transition-colors duration-200
          hover:bg-zinc-100/70
          gap-3
        `}
      >
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="relative flex h-10 shrink-0 items-center justify-start"
        >
          <Image
            src="/noted_logo_transparent.png"
            alt="Noted"
            width={180}
            height={70}
            priority
            className="h-9 w-auto max-w-40 object-contain"
          />
        </motion.div>
      </Link>
    </div>
  )
}