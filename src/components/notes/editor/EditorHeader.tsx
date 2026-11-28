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
    <div className="pb-5">
      <div className="flex items-start gap-4">
        <input
          ref={titleRef}
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled"
          className="min-w-0 flex-1 border-0 bg-transparent text-[34px] font-bold leading-[1.12] tracking-[-0.035em] text-zinc-950 outline-none ring-0 placeholder:text-zinc-200 sm:text-[38px]"
          onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }}
        />

        <div className="flex shrink-0 items-center gap-1 rounded-xl border border-zinc-200/80 bg-white p-1 shadow-[0_4px_14px_rgba(24,24,27,0.05)]">
          <button
            type="button"
            onClick={onAIClick}
            className="flex size-8 items-center justify-center rounded-lg text-violet-600 transition-all hover:bg-violet-50"
            aria-label="Open AI assistant"
            title="AI Assistant"
          >
            <Sparkles size={16} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={onTogglePin}
            className={`flex size-8 items-center justify-center rounded-lg transition-all ${
              note.isPinned
                ? 'bg-amber-50 text-amber-600'
                : 'text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700'
            }`}
            aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            {note.isPinned ? <PinOff size={15} /> : <Pin size={15} />}
          </button>

          <button
            type="button"
            onClick={onToggleArchive}
            className="flex size-8 items-center justify-center rounded-lg text-zinc-400 transition-all hover:bg-zinc-50 hover:text-zinc-700"
            aria-label={note.isArchived ? 'Unarchive note' : 'Archive note'}
            title={note.isArchived ? 'Unarchive' : 'Archive'}
          >
            <Archive size={15} />
          </button>

          <button
            type="button"
            onClick={onDelete}
            className="flex size-8 items-center justify-center rounded-lg text-zinc-400 transition-all hover:bg-red-50 hover:text-red-600"
            aria-label="Delete note"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="mt-3 flex min-h-6 flex-wrap items-center gap-1.5">
        {createdLabel && (
          <span className="rounded-md border border-sky-100 bg-sky-50 px-2 py-1 text-[10px] font-bold tabular-nums text-sky-700">
            {createdLabel}
          </span>
        )}

        <span className="rounded-md border border-violet-100 bg-violet-50 px-2 py-1 text-[10px] font-bold tabular-nums text-violet-700">
          {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
        </span>

        {savedLabel && (
          <span
            className={`rounded-md border px-2 py-1 text-[10px] font-bold ${
              saveStatus === 'saved'
                ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                : 'border-zinc-200 bg-zinc-50 text-zinc-500'
            }`}
          >
            {savedLabel}
          </span>
        )}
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