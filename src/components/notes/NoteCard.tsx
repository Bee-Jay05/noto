'use client'

import { Archive, Pin, PinOff } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { STICKY_COLORS } from '@/types'
import type { NoteWithTags, StickyColorName } from '@/types'

interface NoteCardProps {
  note: NoteWithTags
  isSelected?: boolean
  onTogglePin?: () => void
  onToggleArchive?: () => void
}

export function NoteCard({
  note,
  isSelected = false,
  onTogglePin,
  onToggleArchive,
}: NoteCardProps) {
  const bgColor =
    STICKY_COLORS[note.color as StickyColorName]?.bg ||
    STICKY_COLORS.default.bg

  const textColor =
    STICKY_COLORS[note.color as StickyColorName]?.text ||
    STICKY_COLORS.default.text

  return (
    <Card
      className={`group relative p-4 transition-all ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
      style={{
        backgroundColor: bgColor,
        color: textColor,
      }}
    >
      <div className="absolute right-2 top-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onTogglePin?.()
          }}
          className="rounded-md p-1.5 hover:bg-black/10"
          aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
          title={note.isPinned ? 'Unpin' : 'Pin'}
        >
          {note.isPinned ? (
            <PinOff className="h-4 w-4" />
          ) : (
            <Pin className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleArchive?.()
          }}
          className="rounded-md p-1.5 hover:bg-black/10"
          aria-label={note.isArchived ? 'Unarchive note' : 'Archive note'}
          title={note.isArchived ? 'Unarchive' : 'Archive'}
        >
          <Archive className="h-4 w-4" />
        </button>
      </div>

      <h3 className="truncate pr-16 font-semibold">{note.title}</h3>

      <p className="mt-2 line-clamp-2 text-sm opacity-75">
        {note.content ? 'Has content' : 'No content'}
      </p>

      {note.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {note.tags.slice(0, 2).map((tag) => (
            <span
              key={tag.id}
              className="rounded-full bg-black/10 px-2 py-1 text-xs"
            >
              {tag.name}
            </span>
          ))}

          {note.tags.length > 2 && (
            <span className="text-xs opacity-50">
              +{note.tags.length - 2}
            </span>
          )}
        </div>
      )}
    </Card>
  )
}