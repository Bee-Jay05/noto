'use client'

// components/layout/TopNav.tsx
//
// Drop-in path: components/layout/TopNav.tsx
// Dependencies: framer-motion, lucide-react (already in project)

import { useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Plus, PanelLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useNotesStore } from '@/store/notesStore'
import type { Tag, ViewMode } from '@/types'
import ViewToggle from './ViewToggle'
import { Input } from '../ui/input'
import { SidebarTrigger } from '../ui/sidebar'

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
  const isSidebarOpen       = useNotesStore((s) => s.isSidebarOpen)
  const createNoteAction     = useNotesStore((s) => s.createNoteAction)
  const isCreatingNoteStore  = useNotesStore((s) => s.isCreatingNote)
  const toggleSidebar        = useNotesStore((s) => s.toggleSidebar)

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
    <header className="h-15 shrink-0 flex items-center gap-3 px-4 lg:px-5 bg-[#FEF9F6]/95 backdrop-blur-xl border-b border-[#F3F5F7] shadow-[0_1px_8px_rgba(31,42,58,0.025)]">
      {/* ── Left: mobile menu trigger + breadcrumb ─────────────────────── */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isSidebarOpen}
          className="lg:hidden flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-zinc-200/80 bg-white text-zinc-500 shadow-[0_1px_3px_rgba(24,24,27,0.06)] hover:border-zinc-300/80 hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.96] transition-all duration-150"
        >
          <PanelLeft size={17} strokeWidth={1.8} />
        </button>

        <SidebarTrigger
          aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={isSidebarOpen}
          className="hidden lg:flex size-9 shrink-0 rounded-[10px] border border-zinc-200/80 bg-white text-zinc-500 shadow-[0_1px_3px_rgba(24,24,27,0.06)] hover:border-zinc-300/80 hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.96] transition-all duration-150"
        />

        <div className="min-w-0">
          <Breadcrumb
            activeView={activeView}
            activeTagFilters={activeTagFilters}
            tags={tags}
            noteTitle={title}
            onGoToList={() => setActiveView('list')}
            onClearTagFilters={clearTagFilters}
          />
        </div>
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
          className="sm:hidden flex size-9 items-center justify-center rounded-[10px] border border-zinc-200/80 bg-white text-zinc-500 shadow-[0_1px_3px_rgba(24,24,27,0.06)] hover:border-zinc-300/80 hover:bg-zinc-50 hover:text-zinc-900 transition-all duration-150"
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

  return (
    <span className="truncate text-sm font-medium text-zinc-900">All Notes</span>
  )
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
        className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-zinc-400"
      />
      <Input
        readOnly
        aria-label="Search notes"
        placeholder="Search notes..."
        onClick={onClick}
        onFocus={onClick}
        className="h-9 cursor-pointer rounded-[10px] border-zinc-200/80 bg-zinc-50/80 pl-9 pr-12 text-[13px] text-zinc-700 shadow-[0_1px_2px_rgba(24,24,27,0.025)] placeholder:text-zinc-400 hover:border-zinc-300/90 hover:bg-white hover:shadow-[0_2px_8px_rgba(24,24,27,0.055)]"
      />
      <kbd
        className="pointer-events-none absolute right-2 top-1/2 hidden h-5 -translate-y-1/2 items-center rounded-md border border-zinc-200/90 bg-white px-1.5 font-mono text-[10px] text-zinc-400 shadow-[0_1px_2px_rgba(24,24,27,0.04)] md:inline-flex"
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
      className="flex h-9 items-center gap-1.5 px-3.5 rounded-[10px]
        border border-[#9CAFE0]/70 bg-[linear-gradient(135deg,#B0C4F2_0%,#A2D6F0_100%)] text-[#1F2A3A] text-[13px] font-semibold
        shadow-[0_5px_16px_rgba(176,196,242,0.28),0_1px_2px_rgba(31,42,58,0.10),inset_0_1px_0_rgba(255,255,255,0.28)]
        hover:-translate-y-px hover:shadow-[0_7px_20px_rgba(176,196,242,0.38),0_2px_4px_rgba(31,42,58,0.10)]
        disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0
        transition-all duration-200 shrink-0"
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