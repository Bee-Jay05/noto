'use client'

// components/notes/editor/EditorHeader.tsx
//
// Sits above the Tiptap editor canvas. Three sections, strictly separated:
//   1. Title     — plain <input>, h1-sized, borderless. NOT inside Tiptap.
//   2. Metadata  — created date · word count · save status
//   3. Tags      — chips + inline add-tag input (autocomplete stubbed;
//                  wire up with /api/tags + /api/notes/:id/tags when built)

import { type RefObject, useEffect, useRef, useState } from 'react'
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { Sparkles, Tag as TagIcon, X, Plus, Trash2, Archive, Pin, PinOff } from 'lucide-react'
import type { NoteWithTags, Tag } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type SaveStatus = 'idle' | 'saving' | 'saved'

export interface EditorHeaderProps {
  note: NoteWithTags
  title: string
  onTitleChange: (value: string) => void
  wordCount: number
  saveStatus: SaveStatus
  lastSavedAt: Date | null
  onAIClick: () => void
  onDelete: () => void
  onTogglePin: () => void
  onToggleArchive: () => void
  titleRef: RefObject<HTMLInputElement | null>
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function EditorHeader({
  note,
  title,
  onTitleChange,
  wordCount,
  saveStatus,
  lastSavedAt,
  onAIClick,
  onDelete,
  onTogglePin,
  onToggleArchive,
  titleRef,
}: EditorHeaderProps) {
  const [isAddingTag, setIsAddingTag] = useState(false)
  const [tagQuery, setTagQuery] = useState('')
  const tagInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isAddingTag) setTimeout(() => tagInputRef.current?.focus(), 20)
  }, [isAddingTag])

  // ── Metadata labels ─────────────────────────────────────────────────────

  const createdLabel = (() => {
    try {
      return format(parseISO(note.createdAt), 'MMM d, yyyy')
    } catch {
      return ''
    }
  })()

  const savedLabel = (() => {
    if (saveStatus === 'saving') return 'Saving…'
    if (saveStatus === 'saved' && lastSavedAt) {
      return `Saved ${formatDistanceToNow(lastSavedAt, { addSuffix: true })}`
    }
    if (saveStatus === 'saved') return 'Saved'
    return null
  })()

  // ── Handlers ────────────────────────────────────────────────────────────

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      setIsAddingTag(false)
      setTagQuery('')
      return
    }
    if (e.key === 'Enter') {
      // Wire up: createTagAndAddToNote({ noteId: note.id, name: tagQuery.trim() })
      // or:      addExistingTagToNote({ noteId: note.id, tagId: matchedTag.id })
      // See Phase 9 — /api/notes/:id/tags route
      setIsAddingTag(false)
      setTagQuery('')
    }
  }

  function handleRemoveTag(tag: Tag) {
    // Wire up: removeTagFromNote({ noteId: note.id, tagId: tag.id })
    // See Phase 9 — /api/notes/:id/tags DELETE route
    console.warn('[EditorHeader] removeTag not yet wired — build /api/notes/:id/tags first:', tag.id)
  }

  return (
    <div className="mb-1">
      {/* ── Title ─────────────────────────────────────────────────────── */}
      <input
        ref={titleRef}
        type="text"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Untitled"
        // `resize-none` and single-line deliberately — title is one line.
        // For multi-line titles, switch to a <textarea> with auto-resize.
        className="block w-full text-[2.25rem] font-bold text-gray-900
          bg-transparent border-none outline-none ring-0
          placeholder:text-gray-200 tracking-tight leading-tight
          mb-4 caret-gray-400"
        // Prevent accidental newlines if user pastes rich text
        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }}
      />

      {/* ── Metadata row ──────────────────────────────────────────────── */}
      <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mb-4 min-h-5">
        {createdLabel && (
          <span className="text-xs text-gray-400">{createdLabel}</span>
        )}

        {createdLabel && (
          <span className="text-xs text-gray-300" aria-hidden>·</span>
        )}

        <span className="text-xs text-gray-400">
          {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
        </span>

        {savedLabel && (
          <>
            <span className="text-xs text-gray-300" aria-hidden>·</span>
            <span
              className={[
                'text-xs transition-colors duration-300',
                saveStatus === 'saved' ? 'text-emerald-500' : 'text-gray-400',
              ].join(' ')}
            >
              {savedLabel}
            </span>
          </>
        )}

        {/* AI button — right-aligned */}
        <div className="flex items-center gap-2">
          <button
            onClick={onAIClick}
            className="ml-auto flex items-center gap-1 text-xs text-gray-300
              hover:text-gray-600 transition-colors duration-150
              px-2 py-0.5 rounded-md hover:bg-gray-50"
          >
            <Sparkles size={11} strokeWidth={1.8} />
            <span>AI</span>
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            aria-label="Delete note"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="button"
            onClick={onTogglePin}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-black/5"
            aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
          >
            {note.isPinned ? (
              <PinOff className="h-4 w-4" />
            ) : (
              <Pin className="h-4 w-4" />
            )}
            {note.isPinned ? 'Unpin' : 'Pin'}
          </button>

          <button
            type="button"
            onClick={onToggleArchive}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-black/5"
            aria-label={note.isArchived ? 'Unarchive note' : 'Archive note'}
          >
            <Archive className="h-4 w-4" />
            {note.isArchived ? 'Unarchive' : 'Archive'}
          </button>
        </div>
        
      </div>

      {/* ── Tags row ──────────────────────────────────────────────────── */}
      <div className="flex items-center flex-wrap gap-1.5 min-h-6">
        {note.tags.map((tag) => (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5
              rounded-full text-xs font-medium"
            style={{
              backgroundColor: `${tag.color}1a`, // 10% opacity
              color: tag.color,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: tag.color }}
            />
            {tag.name}
            <button
              onClick={() => handleRemoveTag(tag)}
              aria-label={`Remove tag ${tag.name}`}
              className="ml-0.5 opacity-50 hover:opacity-100 transition-opacity
                rounded-full hover:bg-black/10 p-0.5"
            >
              <X size={9} strokeWidth={2.5} />
            </button>
          </span>
        ))}

        {/* Add tag UI */}
        {isAddingTag ? (
          <div className="relative">
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full
              border border-gray-300 bg-white">
              <TagIcon size={10} strokeWidth={1.8} className="text-gray-400 shrink-0" />
              <input
                ref={tagInputRef}
                value={tagQuery}
                onChange={(e) => setTagQuery(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => {
                  // Short delay so a click on a dropdown option registers first
                  setTimeout(() => { setIsAddingTag(false); setTagQuery('') }, 150)
                }}
                placeholder="Tag name…"
                className="text-xs text-gray-800 placeholder:text-gray-300
                  border-none outline-none bg-transparent w-24"
              />
            </div>
            {/* TODO Phase 9: autocomplete dropdown here
                Fetch from /api/tags, filter by tagQuery, show matching tags.
                On click: addExistingTagToNote({ noteId, tagId }) */}
          </div>
        ) : (
          <button
            onClick={() => setIsAddingTag(true)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full
              text-xs text-gray-300 hover:text-gray-500
              hover:bg-gray-50 transition-colors duration-150"
          >
            <Plus size={10} strokeWidth={2} />
            <span>Add tag</span>
          </button>
        )}
      </div>
    </div>
  )
}