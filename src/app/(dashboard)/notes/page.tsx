'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  noteKeys,
  useCreateNote,
  useNotes,
  useUpdateNote,
} from '@/hooks/useNotes'
import { useQueryClient } from '@tanstack/react-query'
import { deleteNoteRequest } from '@/lib/api/notes-client'
import type { NoteWithTags } from '@/types'
import type { QueryKey } from '@tanstack/react-query'
import { useNotesStore } from '@/store/notesStore'
import NoteEditor from '@/components/notes/NoteEditor'
import ListView from '@/components/notes/ListView'

interface DeleteSnapshot {
  note: NoteWithTags
  previousLists: [QueryKey, NoteWithTags[] | undefined][]
  previousDetail: NoteWithTags | undefined
}

interface PendingDelete {
  note: NoteWithTags
  snapshot: DeleteSnapshot
}

export default function NotesPage() {
  // Get the mutation
  const createNote = useCreateNote()
  const updateNote = useUpdateNote()
  const queryClient = useQueryClient()

  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)

  const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Store actions
  const setCreateNoteAction = useNotesStore((s) => s.setCreateNoteAction)
  const setIsCreatingNote = useNotesStore((s) => s.setIsCreatingNote)

  // Get all notes data for the current filters
  const activeTagFilters = useNotesStore((s) => s.activeTagFilters)
  const showPinnedOnly = useNotesStore((s) => s.showPinnedOnly)
  const showArchivedOnly = useNotesStore((s) => s.showArchivedOnly)
  const searchQuery = useNotesStore((s) => s.searchQuery)
  const selectedNoteId = useNotesStore((s) => s.selectedNoteId)
  const sortOption = useNotesStore((s) => s.sortOption)

  const { data: notes, isLoading: isNotesLoading } = useNotes({
    tagIds: activeTagFilters.length > 0 ? activeTagFilters : undefined,
    isPinned: showPinnedOnly ? true : undefined,
    isArchived: showArchivedOnly ? true : undefined,
    search: searchQuery || undefined,
    sort: sortOption,
  })

  // Get UI state selections
  const activeView = useNotesStore((s) => s.activeView)
  const setSelectedNoteId = useNotesStore((s) => s.setSelectedNoteId)
  const setActiveView = useNotesStore((s) => s.setActiveView)

  // Core handler: create note and transition to editor with auto-focus
  const handleCreateNote = useCallback(() => {
    if (createNote.isPending) return

    setIsCreatingNote(true)

    createNote.mutate(
      {
        title: 'Untitled',
        color: 'default',
        tagIds: [],
      },
      {
        onSuccess: (newNote) => {
          setIsCreatingNote(false)
          setSelectedNoteId(newNote.id)
          setActiveView('editor')
        },
        onError: (error) => {
          setIsCreatingNote(false)
          console.error('Failed to create note:', error)
        },
      }
    )
  }, [
    createNote,
    setSelectedNoteId,
    setActiveView,
    setIsCreatingNote,
  ])

  const handleDeleteNote = useCallback(
    (note: NoteWithTags) => {
      // Only allow one pending deletion at a time.
      if (pendingDelete) return

      const previousLists = queryClient.getQueriesData<NoteWithTags[]>({
        queryKey: noteKeys.lists(),
      })

      const previousDetail = queryClient.getQueryData<NoteWithTags>(
        noteKeys.detail(note.id)
      )

      const snapshot: DeleteSnapshot = {
        note,
        previousLists,
        previousDetail,
      }

      // Remove the note immediately from every cached list.
      queryClient.setQueriesData<NoteWithTags[]>(
        { queryKey: noteKeys.lists() },
        (oldData) => {
          if (!oldData) return oldData
          return oldData.filter((cachedNote) => cachedNote.id !== note.id)
        }
      )

      // Remove its detail cache.
      queryClient.removeQueries({
        queryKey: noteKeys.detail(note.id),
      })

      // Leave the editor immediately.
      setSelectedNoteId(null)
      setActiveView('list')

      setPendingDelete({
        note,
        snapshot,
      })

      deleteTimerRef.current = setTimeout(async () => {
        try {
          await deleteNoteRequest(note.id)

          // Make sure all list caches reflect the server.
          await queryClient.invalidateQueries({
            queryKey: noteKeys.lists(),
          })

          setPendingDelete(null)
        } catch (error) {
          console.error('Failed to delete note:', error)

          // Server deletion failed, so restore the note.
          snapshot.previousLists.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data)
          })

          queryClient.setQueryData(
            noteKeys.detail(note.id),
            snapshot.previousDetail ?? note
          )

          setPendingDelete(null)
        }
      }, 5000)
    },
    [
      pendingDelete,
      queryClient,
      setSelectedNoteId,
      setActiveView,
    ]
  )

  const handleUndoDelete = useCallback(() => {
    if (!pendingDelete) return

    if (deleteTimerRef.current) {
      clearTimeout(deleteTimerRef.current)
      deleteTimerRef.current = null
    }

    const { note, snapshot } = pendingDelete

    // Restore every cached list exactly as it was.
    snapshot.previousLists.forEach(([queryKey, data]) => {
      queryClient.setQueryData(queryKey, data)
    })

    // Restore the detail cache.
    queryClient.setQueryData(
      noteKeys.detail(note.id),
      snapshot.previousDetail ?? note
    )

    setPendingDelete(null)

    // Reopen the restored note.
    setSelectedNoteId(note.id)
    setActiveView('editor')
  }, [
    pendingDelete,
    queryClient,
    setSelectedNoteId,
    setActiveView,
  ])

  const handleTogglePin = useCallback(
    (note: NoteWithTags) => {
      updateNote.mutate({
        id: note.id,
        data: {
          isPinned: !note.isPinned,
        },
      })
    },
    [updateNote]
  )

  const handleToggleArchive = useCallback(
    (note: NoteWithTags) => {
      updateNote.mutate({
        id: note.id,
        data: {
          isArchived: !note.isArchived,
        },
      })

      // If the note being archived/unarchived is currently open, return to the list view
      if (selectedNoteId === note.id) {
        setSelectedNoteId(null)
        setActiveView('list')
      }
    },
    [updateNote, selectedNoteId, setSelectedNoteId, setActiveView]
  )

  // Register the handler with the store so TopNav and Sidebar can access it
  useEffect(() => {
    setCreateNoteAction(handleCreateNote)
    return () => {
      setCreateNoteAction(null)
    }
  }, [handleCreateNote, setCreateNoteAction])

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) {
        clearTimeout(deleteTimerRef.current)
      }
    }
  }, [])

  return (
    <main className="relative flex-1 overflow-auto">
      {activeView === 'editor' && (
        <NoteEditor
          onDelete={handleDeleteNote}
          onTogglePin={handleTogglePin}
          onToggleArchive={handleToggleArchive}
        />
      )}

      {activeView === 'list' && (
        <ListView
          notes={notes || []}
          isLoading={isNotesLoading}
          onTogglePin={handleTogglePin}
          onToggleArchive={handleToggleArchive}
          onDelete={handleDeleteNote}
        />
      )}

      {activeView === 'board' && <div>Board view coming soon</div>}

      {pendingDelete && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-lg border bg-background px-4 py-3 shadow-lg">
          <span className="text-sm">
            Note moved to trash
          </span>

          <button
            type="button"
            onClick={handleUndoDelete}
            className="text-sm font-medium underline underline-offset-4"
          >
            Undo
          </button>
        </div>
      )}
    </main>
  )
}