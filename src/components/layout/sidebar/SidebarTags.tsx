'use client'

import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'

interface Tag {
  id: string
  name: string
  color: string
  noteCount: number
}

interface Props {
  isOpen: boolean
  tags: Tag[]
}

export default function SidebarTags({
  isOpen,
  tags,
}: Props) {
  if (!isOpen) return null

  return (
    <section>

      <div
        className="
          mb-2 flex items-center justify-between
          px-3
        "
      >
        <p
          className="
            text-[11px]
            font-medium
            uppercase
            tracking-[0.14em]

            text-zinc-400
          "
        >
          Tags
        </p>

        <button
          className="
            flex h-6 w-6 items-center justify-center

            rounded-md

            text-zinc-400

            transition-colors duration-200

            hover:bg-zinc-100
            hover:text-zinc-700
          "
        >
          <Plus size={14} />
        </button>
      </div>

      {tags.length === 0 ? (
        <div
          className="
            rounded-2xl border border-dashed border-zinc-200
            px-4 py-6 text-center
          "
        >
          <p className="text-sm text-zinc-500">
            No tags yet
          </p>

          <p className="mt-1 text-xs text-zinc-400">
            Organize your notes
          </p>
        </div>
      ) : (
        <div className="space-y-1">

          {tags.map((tag) => (
            <motion.button
              key={tag.id}
              whileHover={{
                scale: 1.01,
              }}
              whileTap={{
                scale: 0.99,
              }}
              className="
                group

                flex h-10 w-full items-center

                rounded-xl

                px-3

                text-zinc-600

                transition-all duration-200

                hover:bg-zinc-100
                hover:text-zinc-900
              "
            >
              <span
                className="
                  h-2.5 w-2.5 shrink-0 rounded-full
                "
                style={{
                  backgroundColor: tag.color,
                }}
              />

              <span
                className="
                  ml-3 truncate
                  text-sm font-medium
                "
              >
                {tag.name}
              </span>

              <span
                className="
                  ml-auto

                  rounded-md

                  bg-zinc-100

                  px-1.5 py-0.5

                  text-[11px]

                  text-zinc-500
                "
              >
                {tag.noteCount}
              </span>
            </motion.button>
          ))}

        </div>
      )}

    </section>
  )
}