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
        flex h-10 w-full items-center gap-3
        rounded-[10px]

        bg-[#B0C4F2]
        px-3

        text-[#1F2A3A]

        shadow-sm
        transition-all duration-200

        hover:bg-[#A2D6F0]

        disabled:opacity-50
        disabled:cursor-not-allowed
      `}
    >
      {isCreating ? (
        <Loader2 size={18} className="shrink-0 animate-spin" />
      ) : (
        <Plus size={18} className="shrink-0" />
      )}

      <AnimatePresence>
          <motion.div
            className="flex flex-1 items-center justify-start"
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
        
      </AnimatePresence>
    </motion.button>
  )
}