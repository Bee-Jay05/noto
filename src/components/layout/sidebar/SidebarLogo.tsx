'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'

interface Props {
  isOpen: boolean
  onNavigate: () => void
}

export default function SidebarLogo({
  isOpen,
  onNavigate,
}: Props) {
  return (
    <div className="border-b border-zinc-200/70 px-3 py-4">
      <Link
        href="/notes"
        onClick={onNavigate}
        className={`
          group flex items-center rounded-2xl p-2
          transition-colors duration-200
          hover:bg-zinc-100/70
          ${isOpen ? 'gap-3' : 'justify-center'}
        `}
      >
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          className="
            relative flex h-10 w-10 shrink-0 items-center justify-center
            rounded-2xl
            bg-zinc-900
            shadow-sm
          "
        >
          {/* Dummy Logo */}
          <div className="relative h-4 w-4">
            <div className="absolute inset-0 rotate-45 rounded-[3px] border-2 border-white" />
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{
                opacity: 0,
                x: -10,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -10,
              }}
              transition={{
                duration: 0.15,
              }}
              className="min-w-0"
            >
              <h2
                className="
                  truncate
                  font-display
                  text-[15px]
                  font-semibold
                  tracking-tight
                  text-zinc-900
                "
              >
                Notevo
              </h2>

              <p
                className="
                  truncate
                  text-xs
                  text-zinc-500
                "
              >
                Personal Workspace
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>
    </div>
  )
}