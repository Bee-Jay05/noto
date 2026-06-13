'use client'

import {
  Archive,
  FileText,
  Pin,
  Star,
} from 'lucide-react'

import { motion, AnimatePresence } from 'framer-motion'

import { useNotesStore } from '@/store/notesStore'

const NAV_ITEMS = [
  {
    id: 'all',
    label: 'All Notes',
    icon: FileText,
  },
  {
    id: 'favorites',
    label: 'Favorites',
    icon: Star,
  },
  {
    id: 'pinned',
    label: 'Pinned',
    icon: Pin,
  },
  {
    id: 'archived',
    label: 'Archived',
    icon: Archive,
  },
]

export default function SidebarNavigation({
  isOpen,
}: {
  isOpen: boolean
}) {
  const {
    activeView,
    setActiveView,
  } = useNotesStore()
 
  const {
    showPinnedOnly,
    showArchivedOnly,
    showFavoritesOnly,
    setShowPinnedOnly,
    setShowArchivedOnly,
    setShowFavoritesOnly,
    resetFilters,
  } = useNotesStore()

  return (
    <nav>

      {isOpen && (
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
          Workspace
        </p>
      )}

      <div className="space-y-1">

        {NAV_ITEMS.map(
          ({
            id,
            label,
            icon: Icon,
          }) => {
            const isActive =
              id === 'all'
                ? activeView === 'list' && !showFavoritesOnly && !showPinnedOnly && !showArchivedOnly
                : id === 'favorites'
                ? showFavoritesOnly
                : id === 'pinned'
                ? showPinnedOnly
                : id === 'archived'
                ? showArchivedOnly
                : false

            const handleClick = () => {
              if (id === 'all') {
                resetFilters()
                setActiveView('list')
                return
              }

              // ensure we're in list view when toggling these filters
              setActiveView('list')

              if (id === 'favorites') {
                setShowFavoritesOnly(true)
                setShowPinnedOnly(false)
                setShowArchivedOnly(false)
                return
              }

              if (id === 'pinned') {
                setShowPinnedOnly(true)
                setShowFavoritesOnly(false)
                setShowArchivedOnly(false)
                return
              }

              if (id === 'archived') {
                setShowArchivedOnly(true)
                setShowFavoritesOnly(false)
                setShowPinnedOnly(false)
                return
              }
            }

            return (
              <motion.button
                key={id}
                onClick={handleClick}
                whileTap={{
                  scale: 0.98,
                }}
                className={`
                  group

                  flex h-10 w-full items-center

                  rounded-xl

                  px-3

                  transition-all duration-200

                  ${
                    isActive
                      ? `
                        bg-zinc-900
                        text-white
                        shadow-sm
                      `
                      : `
                        text-zinc-600
                        hover:bg-zinc-100
                        hover:text-zinc-900
                      `
                  }

                  ${
                    !isOpen
                      ? 'justify-center'
                      : ''
                  }
                `}
              >
                <Icon
                  size={18}
                  strokeWidth={2}
                  className="
                    shrink-0
                  "
                />

                <AnimatePresence>

                  {isOpen && (
                    <motion.span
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
                      transition={{
                        duration: 0.15,
                      }}
                      className="
                        ml-3

                        text-[14px]
                        font-medium
                      "
                    >
                      {label}
                    </motion.span>
                  )}

                </AnimatePresence>

              </motion.button>
            )
          }
        )}

      </div>

    </nav>
  )
}