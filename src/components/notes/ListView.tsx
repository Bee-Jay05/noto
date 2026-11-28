'use client'

import {
  ChevronDown,
  Grid2X2,
  List,
  NotebookPen,
  Plus,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react'

import { useNotesStore } from '@/store/notesStore'
import { NoteCard } from '@/components/notes/NoteCard'
import type { NoteWithTags, SortOption } from '@/types'

interface ListViewProps {
  notes: NoteWithTags[]
  isLoading: boolean
  onTogglePin: (note: NoteWithTags) => void
  onToggleArchive: (note: NoteWithTags) => void
  onDelete: (note: NoteWithTags) => void
}

export default function ListView({
  notes,
  isLoading,
  onTogglePin,
  onToggleArchive,
  onDelete,
}: ListViewProps) {
  const setSelectedNoteId = useNotesStore((s) => s.setSelectedNoteId)
  const setActiveView = useNotesStore((s) => s.setActiveView)

  const sortOption = useNotesStore((s) => s.sortOption)
  const setSortOption = useNotesStore((s) => s.setSortOption)

  const listViewMode = useNotesStore((s) => s.listViewMode)
  const setListViewMode = useNotesStore((s) => s.setListViewMode)

  const activeTagFilters = useNotesStore((s) => s.activeTagFilters)
  const showPinnedOnly = useNotesStore((s) => s.showPinnedOnly)
  const showArchivedOnly = useNotesStore((s) => s.showArchivedOnly)
  const searchQuery = useNotesStore((s) => s.searchQuery)

  const resetFilters = useNotesStore((s) => s.resetFilters)
  const setSearchQuery = useNotesStore((s) => s.setSearchQuery)

  const createNoteAction = useNotesStore((s) => s.createNoteAction)

  const openNote = (note: NoteWithTags) => {
    setSelectedNoteId(note.id)
    setActiveView('editor')
  }

  const clearFilters = () => {
    resetFilters()
    setSearchQuery('')
  }

  const clearSearch = () => {
    setSearchQuery('')
  }

  const pinnedNotes = notes.filter((note) => note.isPinned)
  const regularNotes = notes.filter((note) => !note.isPinned)

  const hasFilters =
    activeTagFilters.length > 0 ||
    showPinnedOnly ||
    showArchivedOnly

  const isSearchEmpty = searchQuery.trim().length > 0 && notes.length === 0

  const isFilteredEmpty =
    !isSearchEmpty && hasFilters && notes.length === 0

  const renderNotes = (items: NoteWithTags[]) => {
    if (listViewMode === 'compact') {
      return (
        <div className="space-y-2">
          {items.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              compact
              onEdit={() => openNote(note)}
              onTogglePin={() => onTogglePin(note)}
              onToggleArchive={() => onToggleArchive(note)}
              onDelete={() => onDelete(note)}
            />
          ))}
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onEdit={() => openNote(note)}
            onTogglePin={() => onTogglePin(note)}
            onToggleArchive={() => onToggleArchive(note)}
            onDelete={() => onDelete(note)}
          />
        ))}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-400 space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="h-9 w-40 animate-pulse rounded-lg bg-zinc-100" />
          <div className="h-10 w-24 animate-pulse rounded-xl bg-zinc-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-2xl border border-zinc-100 bg-zinc-100/70"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto min-h-full max-w-400 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[24px] font-bold leading-tight tracking-tight text-zinc-950">
              All notes
            </h1>
            {notes.length > 0 && (
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-[11px] font-bold tabular-nums text-zinc-500">
                {notes.length}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[13px] text-zinc-400">
            Your ideas, organized and ready when you are.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative transition-transform duration-200 hover:-translate-y-px">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <select
              id="note-sort"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value as SortOption)}
              className="h-11 appearance-none rounded-xl border border-zinc-200/90 bg-white py-2 pl-9 pr-9 text-[12px] font-bold text-zinc-700 shadow-[0_2px_4px_rgba(24,24,27,0.04),0_8px_18px_rgba(24,24,27,0.06)] outline-none transition-all hover:border-zinc-300 hover:shadow-[0_3px_6px_rgba(24,24,27,0.05),0_10px_24px_rgba(24,24,27,0.08)] focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/5"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="updated">Updated</option>
              <option value="alphabetical">A–Z</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          </div>

          <div className="flex h-11 items-center rounded-xl border border-zinc-200/90 bg-white p-1 shadow-[0_2px_4px_rgba(24,24,27,0.04),0_8px_18px_rgba(24,24,27,0.06)] transition-shadow duration-200 hover:shadow-[0_3px_6px_rgba(24,24,27,0.05),0_10px_24px_rgba(24,24,27,0.08)]">
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={listViewMode === 'grid'}
              onClick={() => setListViewMode('grid')}
              className={`flex size-9 items-center justify-center rounded-lg transition-all ${
                listViewMode === 'grid'
                  ? 'bg-[#B0C4F2] text-[#1F2A3A] shadow-[0_4px_10px_rgba(176,196,242,0.32)]'
                  : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700'
              }`}
            >
              <Grid2X2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Compact view"
              aria-pressed={listViewMode === 'compact'}
              onClick={() => setListViewMode('compact')}
              className={`flex size-9 items-center justify-center rounded-lg transition-all ${
                listViewMode === 'compact'
                  ? 'bg-[#B0C4F2] text-[#1F2A3A] shadow-[0_4px_10px_rgba(176,196,242,0.32)]'
                  : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Search empty state */}
      {isSearchEmpty && (
        <EmptyState
          icon={<SearchX className="h-10 w-10" />}
          title={`No results for "${searchQuery}"`}
          actionLabel="Clear search"
          onAction={clearSearch}
        />
      )}

      {/* Filter empty state */}
      {isFilteredEmpty && (
        <EmptyState
          icon={<SlidersHorizontal className="h-10 w-10" />}
          title="No notes match your filters."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      )}

      {/* Completely empty state */}
      {!isSearchEmpty && !isFilteredEmpty && notes.length === 0 && (
        <EmptyState
          icon={<NotebookPen className="h-10 w-10" />}
          title="No notes yet. Create your first one."
          actionLabel="New Note"
          onAction={() => {
            if (createNoteAction) {
              createNoteAction()
            }
          }}
        />
      )}

      {/* Notes */}
      {notes.length > 0 && (
        <div className="space-y-8">
          {/* Pinned */}
          {pinnedNotes.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">Pinned</h2>
                <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-zinc-400">
                  {pinnedNotes.length}
                </span>
              </div>

              {renderNotes(pinnedNotes)}
            </section>
          )}

          {/* Regular notes */}
          {regularNotes.length > 0 && (
            <section className="space-y-4">
              {pinnedNotes.length > 0 && (
                <div className="flex items-center gap-2">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.12em] text-zinc-500">All Notes</h2>
                  <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-zinc-400">
                    {regularNotes.length}
                  </span>
                </div>
              )}

              {renderNotes(regularNotes)}
            </section>
          )}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Compact note                                                               */
/* -------------------------------------------------------------------------- */

interface CompactNoteProps {
  note: NoteWithTags
  onEdit: () => void
  onTogglePin: () => void
  onToggleArchive: () => void
  onDelete: () => void
}

function CompactNote({
  note,
  onEdit,
  onTogglePin,
  onToggleArchive,
  onDelete,
}: CompactNoteProps) {
  const formattedDate = new Date(note.updatedAt).toLocaleDateString(
    'en-US',
    {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }
  )

  return (
    <div className="group flex items-center gap-3 rounded-lg border bg-background px-4 py-3 transition-colors hover:bg-muted/40">
      <div
        className="h-8 w-1 shrink-0 rounded-full"
        style={{
          backgroundColor: note.color,
        }}
      />

      <button
        type="button"
        onClick={onEdit}
        className="min-w-0 flex-1 text-left"
      >
        <p className="truncate text-sm font-medium">
          {note.title || 'Untitled'}
        </p>
      </button>

      <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
        {formattedDate}
      </span>

      {note.isPinned && (
        <button
          type="button"
          onClick={onTogglePin}
          aria-label="Unpin note"
          className="shrink-0 text-xs text-muted-foreground hover:text-foreground"
        >
          Pinned
        </button>
      )}

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onTogglePin}
          className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {note.isPinned ? 'Unpin' : 'Pin'}
        </button>

        <button
          type="button"
          onClick={onToggleArchive}
          className="hidden rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground sm:block"
        >
          {note.isArchived ? 'Unarchive' : 'Archive'}
        </button>

        <button
          type="button"
          onClick={onDelete}
          className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  actionLabel: string
  onAction: () => void
}

function EmptyState({
  icon,
  title,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-105 items-center justify-center rounded-3xl border border-dashed border-zinc-200 bg-zinc-50/40">
      <div className="flex max-w-sm flex-col items-center px-6 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-zinc-400 shadow-[0_10px_30px_rgba(24,24,27,0.06)]">
          {icon}
        </div>

        <p className="text-[15px] font-semibold text-zinc-700">{title}</p>

        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-900 px-4 text-[12px] font-semibold text-white shadow-[0_8px_20px_rgba(24,24,27,0.14)] transition-all hover:-translate-y-0.5 hover:bg-zinc-800 active:translate-y-0"
        >
          <Plus className="h-3.5 w-3.5" />
          {actionLabel}
        </button>
      </div>
    </div>
  )
}