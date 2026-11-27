'use client'

// components/layout/TopNav.tsx
//
// Drop-in path: components/layout/TopNav.tsx
// Dependencies: framer-motion, lucide-react (already in project)

import { useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Plus, Menu, ChevronRight, Loader2 } from 'lucide-react'
import { useNotesStore } from '@/store/notesStore'
import type { Tag, ViewMode } from '@/types'
import ViewToggle from './ViewToggle'
import { Input } from '../ui/input'

const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 26 } as const

export type TopNavTag = Pick<Tag, 'id' | 'name'>

export interface TopNavProps {
  /**
   * Title of the currently open note. Only read when activeView === 'editor'.
   * Pass the live value from your note-fetching hook so the breadcrumb stays
   * in sync as the user retitles the note.
   */
  title?: string
  /**
   * Full tag list — used to resolve active tag-filter IDs into display names
   * for the breadcrumb. Pass the same array your Sidebar consumes.
   */
  tags?: TopNavTag[]
  /**
   * Called when "New Note" is clicked or ⌘N is pressed.
   *
   * If omitted, falls back to a Zustand-only default: clears the selected
   * note and switches to editor view. Once `useCreateNote` (TanStack Query,
   * Phase 4) exists, wire it here instead:
   *
   *   const createNote = useCreateNote()
   *   <TopNav
   *     onNewNote={() => createNote.mutate(undefined, {
   *       onSuccess: (note) => {
   *         setSelectedNoteId(note.id)
   *         setActiveView('editor')
   *       },
   *     })}
   *     isCreatingNote={createNote.isPending}
   *   />
   */
  onNewNote?: () => void
  /** Shows a spinner on the New Note button while a create mutation is in flight. */
  isCreatingNote?: boolean
}

export default function TopNav({
  title,
  tags = [],
  onNewNote,
  isCreatingNote = false,
}: TopNavProps) {
  // Individual primitive/action selectors. Each is a narrow subscription, so
  // TopNav only re-renders when the slice it actually reads changes.
  // A single `useNotesStore(s => s)` would re-render TopNav on every
  // keystroke in the editor (searchQuery, saveStatus, etc.) — wasted work
  // for a component that animates on every render via Framer Motion.
  const activeView           = useNotesStore((s) => s.activeView)
  const activeTagFilters     = useNotesStore((s) => s.activeTagFilters)
  const setActiveView        = useNotesStore((s) => s.setActiveView)
  const setSelectedNoteId    = useNotesStore((s) => s.setSelectedNoteId)
  const setIsSearchOpen      = useNotesStore((s) => s.setIsSearchOpen)
  const clearTagFilters      = useNotesStore((s) => s.clearTagFilters)
  const toggleSidebar        = useNotesStore((s) => s.toggleSidebar)
  const createNoteAction     = useNotesStore((s) => s.createNoteAction)
  const isCreatingNoteStore  = useNotesStore((s) => s.isCreatingNote)

  const handleNewNote = useCallback(() => {
    // Priority: use prop callback if provided, otherwise use store action
    if (onNewNote) {
      onNewNote()
      return
    }

    if (createNoteAction) {
      createNoteAction()
      return
    }

    // Fallback: no callback available, just switch to editor view
    setSelectedNoteId(null)
    setActiveView('editor')
  }, [onNewNote, createNoteAction, setSelectedNoteId, setActiveView])

  // ⌘K → open search · ⌘N → new note
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen(true)
        return
      }

      // Note: Chrome/Edge reserve ⌘N for "new browser window" and ignore
      // preventDefault — this fires correctly in Safari, Firefox, and any
      // PWA/Electron shell. The on-screen button is the reliable fallback.
      if (mod && !e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        handleNewNote()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setIsSearchOpen, handleNewNote])

  return (
    <header className="h-14 shrink-0 flex items-center gap-3 px-4 lg:px-6 bg-white border-b border-gray-100">
      {/* ── Left: mobile menu trigger + breadcrumb ─────────────────────── */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          onClick={toggleSidebar}
          aria-label="Open menu"
          className="lg:hidden -ml-1 p-1.5 rounded-lg text-gray-400
            hover:bg-gray-50 hover:text-gray-700 transition-colors duration-150"
        >
          <Menu size={16} strokeWidth={1.8} />
        </button>

        <Breadcrumb
          activeView={activeView}
          activeTagFilters={activeTagFilters}
          tags={tags}
          noteTitle={title}
          onGoToList={() => setActiveView('list')}
          onClearTagFilters={clearTagFilters}
        />
      </div>

      {/* ── Middle: search trigger (sm and up) ─────────────────────────── */}
      <div className="hidden sm:flex flex-1 justify-center max-w-md">
        <SearchTrigger onClick={() => setIsSearchOpen(true)} className="w-full max-w-sm" />
      </div>

      {/* ── Right: mobile search icon, ViewToggle, New Note ────────────── */}
      <div className="flex items-center justify-end gap-2 flex-1">
        <button
          onClick={() => setIsSearchOpen(true)}
          aria-label="Search notes"
          className="sm:hidden p-1.5 rounded-lg text-gray-400
            hover:bg-gray-50 hover:text-gray-700 transition-colors duration-150"
        >
          <Search size={16} strokeWidth={1.8} />
        </button>

        <ViewToggle />

        <NewNoteButton onClick={handleNewNote} loading={isCreatingNote || isCreatingNoteStore} />
      </div>
    </header>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Breadcrumb
//
// Editor view is the only true hierarchy: All Notes > [Note Title].
// List and Board are different visualizations of the *same* data, so they
// share breadcrumb logic — both collapse to "All Notes", or, if tag filters
// are active, "All Notes > #tag1, #tag2".
// ─────────────────────────────────────────────────────────────────────────────

interface BreadcrumbProps {
  activeView: ViewMode
  activeTagFilters: string[]
  tags: TopNavTag[]
  noteTitle?: string
  onGoToList: () => void
  onClearTagFilters: () => void
}

function Breadcrumb({
  activeView,
  activeTagFilters,
  tags,
  noteTitle,
  onGoToList,
  onClearTagFilters,
}: BreadcrumbProps) {
  if (activeView === 'editor') {
    return (
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          onClick={onGoToList}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors duration-150 shrink-0"
        >
          All Notes
        </button>
        <ChevronRight size={13} strokeWidth={2} className="text-gray-300 shrink-0" />
        <span className="text-sm font-medium text-gray-900 truncate">
          {noteTitle || 'Untitled'}
        </span>
      </div>
    )
  }

  if (activeTagFilters.length > 0) {
    const activeTags = tags.filter((t) => activeTagFilters.includes(t.id))
    return (
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          onClick={onClearTagFilters}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors duration-150 shrink-0"
        >
          All Notes
        </button>
        {activeTags.length > 0 && (
          <>
            <ChevronRight size={13} strokeWidth={2} className="text-gray-300 shrink-0" />
            <span className="text-sm font-medium text-gray-900 truncate">
              {activeTags.map((t) => `#${t.name}`).join(', ')}
            </span>
          </>
        )}
      </div>
    )
  }

  return <span className="text-sm font-medium text-gray-900">All Notes</span>
}

// ─────────────────────────────────────────────────────────────────────────────
// SearchTrigger
// ─────────────────────────────────────────────────────────────────────────────

interface SearchTriggerProps {
  onClick: () => void
  className?: string
}

function SearchTrigger({ onClick, className = '' }: SearchTriggerProps) {
  return (
    <div className={`relative ${className}`}>
      <Search
        size={13}
        strokeWidth={2}
        className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-400"
      />
      <Input
        readOnly
        aria-label="Search notes"
        placeholder="Search notes..."
        onClick={onClick}
        onFocus={onClick}
        className="cursor-pointer bg-gray-50 pl-9 pr-12 text-sm text-gray-700 placeholder:text-gray-400 hover:border-gray-300/80 hover:bg-gray-100"
      />
      <kbd
        className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center rounded-md
          border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-gray-400 md:inline-flex"
      >
        ⌘K
      </kbd>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// NewNoteButton
// ─────────────────────────────────────────────────────────────────────────────

interface NewNoteButtonProps {
  onClick: () => void
  loading: boolean
}

function NewNoteButton({ onClick, loading }: NewNoteButtonProps) {
  return (
    <motion.button
      whileHover={loading ? undefined : { scale: 1.02, y: -1 }}
      whileTap={loading ? undefined : { scale: 0.97, y: 0 }}
      transition={SPRING_SNAPPY}
      onClick={onClick}
      disabled={loading}
      aria-label="New note"
      className="flex items-center gap-1.5 h-8 px-3 rounded-lg
        bg-gray-900 text-white text-sm font-medium
        hover:shadow-[0_4px_14px_rgba(0,0,0,0.18)]
        disabled:opacity-60 disabled:cursor-not-allowed
        transition-shadow duration-200 shrink-0"
    >
      {loading ? (
        <Loader2 size={13} className="animate-spin" />
      ) : (
        <Plus size={14} strokeWidth={2.4} />
      )}
      <span className="hidden md:inline tracking-tight">
        {loading ? 'Creating…' : 'New Note'}
      </span>
      {!loading && (
        <kbd className="hidden lg:inline text-[11px] font-mono text-white/40 ml-0.5">⌘N</kbd>
      )}
    </motion.button>
  )
}