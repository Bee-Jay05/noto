'use client'

// components/layout/ViewToggle.tsx
//
// Drop-in path: components/layout/ViewToggle.tsx
// Dependencies: framer-motion, lucide-react (already in project)

import { motion } from 'framer-motion'
import { List, FileText, LayoutGrid, type LucideIcon } from 'lucide-react'
import { useNotesStore } from '@/store/notesStore'
import type { ViewMode } from '@/types'

export interface ViewToggleProps {
  className?: string
}

interface ViewOption {
  id: ViewMode
  label: string
  icon: LucideIcon
}

const VIEW_OPTIONS: readonly ViewOption[] = [
  { id: 'list',   label: 'List',   icon: List       },
  { id: 'editor', label: 'Editor', icon: FileText   },
  { id: 'board',  label: 'Board',  icon: LayoutGrid },
]

// Stiffer than the sidebar's spring — this pill is small and should feel
// like it snaps into place, not glides.
const PILL_SPRING = { type: 'spring', stiffness: 500, damping: 36 } as const

export default function ViewToggle({ className = '' }: ViewToggleProps) {
  // Selector subscriptions: ViewToggle re-renders only when activeView
  // changes, not on every store update (search query, save status, etc.).
  const activeView    = useNotesStore((s) => s.activeView)
  const setActiveView = useNotesStore((s) => s.setActiveView)

  return (
    <div
      role="tablist"
      aria-label="View"
      className={`relative inline-flex items-center gap-0.5 p-1 rounded-[10px] bg-gray-100 ${className}`}
    >
      {VIEW_OPTIONS.map(({ id, label, icon: Icon }) => {
        const isActive = activeView === id
        return (
          <button
            key={id}
            role="tab"
            aria-selected={isActive}
            aria-label={label}
            onClick={() => setActiveView(id)}
            className="relative px-2.5 py-[5px] rounded-lg text-sm font-medium"
          >
            {isActive && (
              // Shared layoutId: Framer Motion animates this element's
              // position/size between buttons whenever activeView changes,
              // producing the sliding-pill effect with zero manual math.
              // Assumes a single ViewToggle instance per page — if you ever
              // render two simultaneously, give each a unique layoutId.
              <motion.div
                layoutId="view-toggle-pill"
                transition={PILL_SPRING}
                className="absolute inset-0 bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
              />
            )}
            <span
              className={`relative z-10 flex items-center gap-1.5 transition-colors duration-150 ${
                isActive ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={13} strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="hidden md:inline tracking-tight">{label}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}