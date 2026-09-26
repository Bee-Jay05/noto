'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Loader2 } from 'lucide-react'

interface Props {
  isOpen: boolean
  onOpen: () => void
  isCreating?: boolean
}

export default function SidebarQuickCapture({
  isOpen,
  onOpen,
  isCreating = false,
}: Props) {
  return (
    <motion.button
      onClick={onOpen}
      disabled={isCreating}
      whileHover={{ scale: isCreating ? 1 : 1.01 }}
      whileTap={{ scale: isCreating ? 1 : 0.98 }}
      className={`
        group
        flex h-11 w-full items-center
        rounded-2xl

        bg-zinc-900
        px-3

        text-white

        shadow-sm
        transition-all duration-200

        hover:bg-zinc-800
        hover:shadow-md

        disabled:opacity-50
        disabled:cursor-not-allowed

        ${isOpen ? '' : 'justify-center'}
      `}
    >
      {isCreating ? (
        <Loader2 size={18} className="shrink-0 animate-spin" />
      ) : (
        <Plus size={18} className="shrink-0" />
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{
              opacity: 0,
              x: -8,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            exit={{
              opacity: 0,
              x: -8,
            }}
            className="
              ml-3 flex flex-1 items-center justify-between
            "
          >
            <span
              className="
                text-sm font-medium
              "
            >
              Quick Capture
            </span>

            <kbd
              className="
                rounded-md
                border border-white/20
                bg-white/10

                px-1.5 py-0.5

                text-[11px]
                text-zinc-300
              "
            >
              ⌘N
            </kbd>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  )
}