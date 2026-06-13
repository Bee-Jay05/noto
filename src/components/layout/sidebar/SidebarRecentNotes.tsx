'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Clock } from 'lucide-react'

interface Note {
  id: string
  title: string
}

interface Props {
  isOpen: boolean
  notes: Note[]
}

export default function SidebarRecentNotes({
  isOpen,
  notes,
}: Props) {
  if (!isOpen) return null

  return (
    <section>

      <p
        className="
          mb-2 px-3

          text-[11px]
          font-medium
          uppercase
          tracking-[0.14em]

          text-zinc-400
        "
      >
        Recent
      </p>

      {notes.length === 0 ? (
        <div
          className="
            rounded-2xl border border-dashed border-zinc-200
            px-4 py-6 text-center
          "
        >
          <p className="text-sm text-zinc-500">
            No recent notes
          </p>

          <p className="mt-1 text-xs text-zinc-400">
            Create your first note
          </p>
        </div>
      ) : (
        <div className="space-y-1">

          {notes
            .slice(0, 5)
            .map((note) => (
              <motion.button
                key={note.id}
                whileHover={{
                  scale: 1.01,
                }}
                whileTap={{
                  scale: 0.99,
                }}
                className="
                  group

                  flex h-10 w-full items-center gap-3

                  rounded-xl

                  px-3

                  text-zinc-600

                  transition-all duration-200

                  hover:bg-zinc-100
                  hover:text-zinc-900
                "
              >
                <Clock
                  size={16}
                  className="
                    shrink-0 text-zinc-400
                    group-hover:text-zinc-600
                  "
                />

                <span
                  className="
                    truncate
                    text-sm
                    font-medium
                  "
                >
                  {note.title}
                </span>
              </motion.button>
            ))}

        </div>
      )}

    </section>
  )
}