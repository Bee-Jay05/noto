'use client'

import { useNotesStore } from '@/store/notesStore'
import { NoteCard } from '@/components/notes/NoteCard'
import type { NoteWithTags } from '@/types'

interface ListViewProps {
  notes: NoteWithTags[]
  onTogglePin: (note: NoteWithTags) => void
  onToggleArchive: (note: NoteWithTags) => void
}

export default function ListView({
  notes,
  onTogglePin,
  onToggleArchive,
}: ListViewProps) {
  const setSelectedNoteId = useNotesStore((s) => s.setSelectedNoteId)
  const setActiveView = useNotesStore((s) => s.setActiveView)
  const selectedNoteId = useNotesStore((s) => s.selectedNoteId)

  if (notes.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center text-gray-500">
          <p>No notes yet. Create one to get started!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
      {notes.map((note) => (
        <div
          key={note.id}
          onClick={() => {
            setSelectedNoteId(note.id)
            setActiveView('editor')
          }}
          className="cursor-pointer"
        >
          <NoteCard
            note={note}
            isSelected={selectedNoteId === note.id}
            onTogglePin={() => onTogglePin(note)}
            onToggleArchive={() => onToggleArchive(note)}
          />
        </div>
      ))}
    </div>
  )
}