'use client'

// components/layout/ViewToggle.tsx
//
// Drop-in path: components/layout/ViewToggle.tsx
// Dependencies: framer-motion, lucide-react (already in project)

import { motion } from 'framer-motion'
import { List, FileText, type LucideIcon } from 'lucide-react'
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
      className={`relative inline-flex h-9 items-center gap-0.5 rounded-[10px] border border-[#F3F5F7] bg-[#F3F5F7]/90 p-1 shadow-[0_6px_18px_-8px_rgba(31,42,58,0.20),0_2px_5px_-2px_rgba(31,42,58,0.10),inset_0_1px_0_rgba(255,255,255,0.9)] ${className}`}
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
            className="relative h-7 px-2.5 rounded-[7px] text-[13px] font-medium transition-colors"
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
                className="absolute inset-0 rounded-[7px] border border-[#FDE690] bg-[#FEF9F6] shadow-[0_4px_10px_-5px_rgba(31,42,58,0.25),0_1px_2px_rgba(31,42,58,0.10),inset_0_1px_0_rgba(255,255,255,1)]"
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