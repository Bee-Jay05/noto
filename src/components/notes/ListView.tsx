'use client'

import {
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-32 animate-pulse rounded-md bg-muted" />

          <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-xl border bg-muted/50"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Sort */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />

          <label
            htmlFor="note-sort"
            className="text-sm text-muted-foreground"
          >
            Sort by
          </label>

          <select
            id="note-sort"
            value={sortOption}
            onChange={(event) =>
              setSortOption(event.target.value as SortOption)
            }
            className="rounded-md border bg-background px-2.5 py-1.5 text-sm outline-none transition-colors focus:border-primary"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="updated">Updated</option>
            <option value="alphabetical">A-Z</option>
          </select>
        </div>

        {/* View toggle */}
        <div className="flex items-center rounded-md border bg-background p-1">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={listViewMode === 'grid'}
            onClick={() => setListViewMode('grid')}
            className={`rounded-sm p-1.5 transition-colors ${
              listViewMode === 'grid'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Grid2X2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Compact view"
            aria-pressed={listViewMode === 'compact'}
            onClick={() => setListViewMode('compact')}
            className={`rounded-sm p-1.5 transition-colors ${
              listViewMode === 'compact'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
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
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold">Pinned</h2>
                <span className="text-xs text-muted-foreground">
                  {pinnedNotes.length}
                </span>
              </div>

              {renderNotes(pinnedNotes)}
            </section>
          )}

          {/* Regular notes */}
          {regularNotes.length > 0 && (
            <section className="space-y-3">
              {pinnedNotes.length > 0 && (
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold">All Notes</h2>
                  <span className="text-xs text-muted-foreground">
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
    <div className="flex min-h-105 items-center justify-center">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          {icon}
        </div>

        <p className="text-sm text-muted-foreground">{title}</p>

        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {actionLabel}
        </button>
      </div>
    </div>
  )
}