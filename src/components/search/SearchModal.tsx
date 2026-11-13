'use client'

import { useEffect, useRef, useState } from 'react'
import { Search, X, FileText, Command, Clock } from 'lucide-react'
import { useNotesStore } from '@/store/notesStore'
import { useSearch } from '@/hooks/useSearch'
import { getNoteExcerpt } from '@/lib/utils/search'

function HighlightedText({
  text,
  query,
}: {
  text: string
  query: string
}) {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

  if (!terms.length) return <>{text}</>

  const regex = new RegExp(`(${terms.join('|')})`, 'gi')
  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = terms.some(
          (term) => part.toLowerCase() === term.toLowerCase()
        )

        return isMatch ? (
          <mark
            key={index}
            className="rounded-sm bg-primary/20 text-foreground"
          >
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        )
      })}
    </>
  )
}


export function SearchModal() {
  const isSearchOpen = useNotesStore((state) => state.isSearchOpen)
  const setIsSearchOpen = useNotesStore((state) => state.setIsSearchOpen)
  const setSelectedNoteId = useNotesStore((state) => state.setSelectedNoteId)
  const setActiveView = useNotesStore((state) => state.setActiveView)

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  const inputRef = useRef<HTMLInputElement>(null)

  // Focus the input and manage keyboard dismissal when opened.
  useEffect(() => {
    if (!isSearchOpen) return

    inputRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isSearchOpen, setIsSearchOpen])

  // Reset search state when the modal closes.
  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('')
      setDebouncedQuery('')
    }
  }, [isSearchOpen])

  // Debounce search requests.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query.trim())
    }, 250)

    return () => window.clearTimeout(timeout)
  }, [query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [debouncedQuery])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('notes-recent-searches')

      if (!stored) return

      const parsed: unknown = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        setRecentSearches(
          parsed
            .filter(
              (item): item is string =>
                typeof item === 'string' && item.trim().length > 0
            )
            .slice(0, 5)
        )
      }
    } catch {
      localStorage.removeItem('notes-recent-searches')
    }
  }, [])

  useEffect(() => {
    if (!isSearchOpen || !debouncedQuery) return

    const nextSearches = [
      debouncedQuery,
      ...recentSearches.filter(
        (search) => search.toLowerCase() !== debouncedQuery.toLowerCase()
      ),
    ].slice(0, 5)

    setRecentSearches(nextSearches)

    try {
      localStorage.setItem(
        'notes-recent-searches',
        JSON.stringify(nextSearches)
      )
    } catch {
      // Search still works if browser storage is unavailable.
    }
  }, [debouncedQuery, isSearchOpen])

  const {
    data: results = [],
    isLoading,
    isFetching,
    error,
  } = useSearch(debouncedQuery, isSearchOpen)

  useEffect(() => {
    if (!isSearchOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        if (results.length === 0) return

        event.preventDefault()

        setSelectedIndex((current) =>
          current >= results.length - 1 ? 0 : current + 1
        )
      }

      if (event.key === 'ArrowUp') {
        if (results.length === 0) return

        event.preventDefault()

        setSelectedIndex((current) =>
          current <= 0 ? results.length - 1 : current - 1
        )
      }

      if (event.key === 'Enter') {
        const selectedNote = results[selectedIndex]

        if (!selectedNote) return

        event.preventDefault()
        handleSelectNote(selectedNote.id)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSearchOpen, results, selectedIndex])

  if (!isSearchOpen) return null

  const handleClose = () => {
    setIsSearchOpen(false)
  }

  const handleSelectNote = (noteId: string) => {
    setSelectedNoteId(noteId)
    setActiveView('editor')
    handleClose()
  }

  const isDebouncing = query.trim() !== debouncedQuery

  return (
    <div
      className="fixed inset-0 z-100 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-modal-title"
        className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
      >
        <h2 id="search-modal-title" className="sr-only">
          Search notes
        </h2>

        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your notes..."
            className="h-14 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            autoComplete="off"
            spellCheck={false}
            maxLength={200}
            aria-label="Search notes"
            aria-controls="search-results"
            aria-activedescendant={
              results[selectedIndex]
                ? `search-result-${results[selectedIndex].id}`
                : undefined
            }
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search results */}
        <div
          id="search-results"
          role="listbox"
          aria-label="Search results"
          className="max-h-[50vh] min-h-56 overflow-y-auto"
        >
          {!query.trim() ? (
            recentSearches.length > 0 ? (
              <div className="p-2">
                <div className="flex items-center justify-between px-3 py-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Recent searches
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setRecentSearches([])
                      localStorage.removeItem('notes-recent-searches')
                    }}
                    className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Clear history
                  </button>
                </div>

                {recentSearches.map((search) => (
                  <button
                    key={search}
                    type="button"
                    onClick={() => setQuery(search)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-accent"
                  >
                    <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />

                    <span className="truncate text-foreground">
                      {search}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>

                <p className="text-sm font-medium text-foreground">
                  Search across your notes
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Find notes by title or content.
                </p>
              </div>
            )
          ) : isDebouncing || isLoading || isFetching ? (
            <div className="flex min-h-56 items-center justify-center">
              <p className="text-sm text-muted-foreground">
                Searching...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <p className="text-sm font-medium text-destructive">
                Something went wrong
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {error instanceof Error
                  ? error.message
                  : 'Unable to search your notes. Please try again.'}
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>

              <p className="text-sm font-medium text-foreground">
                No results found
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Try searching with different keywords.
              </p>
            </div>
          ) : (
            <div id="search-results" className="p-2">
              <p className="px-3 py-2 text-xs font-medium text-muted-foreground">
                Search results ({results.length})
              </p>

              {results.map((note) => (
                <button
                  key={note.id}
                  id={`search-result-${note.id}`}
                  type="button"
                  onClick={() => handleSelectNote(note.id)}
                  onMouseEnter={() => setSelectedIndex(results.indexOf(note))}
                  aria-current={selectedIndex === results.indexOf(note) ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors focus-visible:outline-none ${
                    selectedIndex === results.indexOf(note)
                      ? 'bg-accent'
                      : 'hover:bg-accent'
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      <HighlightedText
                        text={note.title || 'Untitled'}
                        query={debouncedQuery}
                      />
                    </p>

                    {getNoteExcerpt(note.content, debouncedQuery) && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        <HighlightedText
                          text={getNoteExcerpt(note.content, debouncedQuery)}
                          query={debouncedQuery}
                        />
                      </p>
                    )}

                    <p className="mt-1 text-xs text-muted-foreground">
                      {note.isArchived ? 'Archived note' : 'Note'}
                      {note.isPinned ? ' · Pinned' : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Keyboard shortcuts */}
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
            <span>to search</span>
          </span>

          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-border px-1.5 py-0.5">
              ESC
            </kbd>
            <span>to close</span>
          </span>
        </div>
      </div>
    </div>
  )
}
