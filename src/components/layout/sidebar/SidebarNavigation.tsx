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
        <p
          className="
            mb-2 px-2.5

            text-[10px]
            font-medium
            uppercase
            tracking-[0.14em]

            text-zinc-400
          "
        >
          Workspace
        </p>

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

                  flex h-10 w-full items-center gap-3

                  rounded-[10px]

                  px-3

                  transition-all duration-200

                  ${
                    isActive
                      ? `
                        border border-[#3A8C70]/60
                        bg-[linear-gradient(135deg,#3E9777_0%,#397F64_100%)]
                        text-[#FFFFFF]
                        shadow-[0_4px_12px_rgba(57,127,100,0.16),inset_0_1px_0_rgba(255,255,255,0.12)]
                      `
                      : `
                        text-zinc-600
                        hover:bg-zinc-100
                        hover:text-zinc-900
                      `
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
                        text-[14px]
                        font-medium
                      "
                    >
                      {label}
                    </motion.span>
                  

                </AnimatePresence>

              </motion.button>
            )
          }
        )}

      </div>

    </nav>
  )
}