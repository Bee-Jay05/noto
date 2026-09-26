'use client'

// hooks/useNotes.ts
//
// Two mutation strategies, by design:
//   - Create / Delete -> standard invalidate-on-success. Discrete,
//     low-frequency actions; one extra round-trip is imperceptible.
//   - Update -> optimistic (onMutate/onError/onSettled). Fires on every
//     ~800ms autosave tick and every board drag-and-drop. A plain
//     invalidate-on-success here would mean a full list refetch on every
//     keystroke pause — the stutter this hook exists to avoid.

import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import type { QueryKey } from '@tanstack/react-query'
import {
  fetchNotes,
  fetchNote,
  createNoteRequest,
  updateNoteRequest,
  deleteNoteRequest,
} from '@/lib/api/notes-client'
import type { CreateNoteInput, Note, NoteFilters, NoteWithTags, UpdateNoteInput } from '@/types'

const NOTES_STALE_TIME_MS = 30_000

// ─────────────────────────────────────────────────────────────────────────────
// Query key factory
//
//   noteKeys.all            -> every notes-related cache entry
//   noteKeys.lists()        -> every list, across all filter combinations
//   noteKeys.list(filters)  -> one specific filtered list
//   noteKeys.detail(id)     -> one specific note
//
// Exported so other hook files (useTags, useBoard) can invalidate notes'
// cache after their own mutations without redefining these keys.
// ─────────────────────────────────────────────────────────────────────────────

export const noteKeys = {
  all: ['notes'] as const,
  lists: () => [...noteKeys.all, 'list'] as const,
  list: (filters?: NoteFilters) => [...noteKeys.lists(), filters ?? {}] as const,
  details: () => [...noteKeys.all, 'detail'] as const,
  detail: (id: string) => [...noteKeys.details(), id] as const,
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. READ HOOKS
// ─────────────────────────────────────────────────────────────────────────────

export function useNotes(filters?: NoteFilters) {
  return useQuery({
    queryKey: noteKeys.list(filters),
    queryFn: () => fetchNotes(filters),
    staleTime: NOTES_STALE_TIME_MS,
    // Keeps the previous filter's results on screen while a new filter
    // resolves, instead of an empty/loading flash — pairs with the
    // Sidebar's tag-filter fade+reposition animation.
    placeholderData: keepPreviousData,
  })
}

export function useNote(id: string | undefined) {
  return useQuery({
    queryKey: noteKeys.detail(id ?? ''),
    // Cast is safe: `enabled` gates execution, so queryFn never runs with id
    // undefined.
    queryFn: () => fetchNote(id as string),
    enabled: Boolean(id),
    staleTime: NOTES_STALE_TIME_MS,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. STRUCTURAL MUTATIONS — standard invalidation
// ─────────────────────────────────────────────────────────────────────────────

export function useCreateNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createNoteRequest,

    onMutate: async (newNoteInput) => {
      // Cancel in-flight list queries to prevent race conditions
      await queryClient.cancelQueries({ queryKey: noteKeys.lists() })

      // Snapshot current cache before optimistic update
      const previousListCaches = queryClient.getQueriesData({
        queryKey: noteKeys.lists(),
      })

      // Generate a temporary ID for the optimistic note
      const tempId = `temp_${Date.now()}`

      // Create optimistic note object matching NoteWithTags shape
      const optimisticNote: NoteWithTags = {
        id: tempId,
        userId: '', // Will be replaced on server response
        title: newNoteInput.title ?? 'Untitled',
        content: newNoteInput.content ?? null,
        color: newNoteInput.color ?? 'default',
        isPinned: false,
        isArchived: false,
        boardColumnId: newNoteInput.boardColumnId ?? null,
        boardPosition: 0,
        wordCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: newNoteInput.tagIds?.map((tagId) => ({
          id: tagId,
          userId: '',
          name: '',
          color: '#94a3b8', // Default tag color from DB schema
          createdAt: new Date().toISOString(),
        })) ?? [],
      }

      // Optimistically update all list caches to include the new note
      queryClient.setQueriesData(
        { queryKey: noteKeys.lists() },
        (oldData: NoteWithTags[] | undefined) => {
          if (!oldData) return [optimisticNote]
          return [optimisticNote, ...oldData]
        }
      )

      // Also set the detail cache so the editor renders immediately
      queryClient.setQueryData(noteKeys.detail(tempId), optimisticNote)

      // Return snapshot for rollback if needed
      return { previousListCaches, tempId, optimisticNote }
    },

    onSuccess: (serverNote, _input, context) => {
      if (!context) return

      const { tempId, previousListCaches } = context

      // Replace the optimistic note (with temp ID) with the real server note
      queryClient.setQueryData(noteKeys.detail(serverNote.id), serverNote)

      // Update all list caches: replace optimistic note with real note
      queryClient.setQueriesData(
        { queryKey: noteKeys.lists() },
        (oldData: NoteWithTags[] | undefined) => {
          if (!oldData) return [serverNote]
          // Replace temp note with real note (matching by reference since we know the temp is first)
          return oldData.map((note) => (note.id === tempId ? serverNote : note))
        }
      )

      // Clean up the old temp detail cache if it still exists
      queryClient.removeQueries({ queryKey: noteKeys.detail(tempId) })
    },

    onError: (_error, _input, context) => {
      if (!context) return

      const { previousListCaches } = context

      // Rollback: restore all previous list caches from snapshot
      previousListCaches.forEach(([queryKey, previousData]) => {
        queryClient.setQueryData(queryKey, previousData)
      })
    },

    onSettled: () => {
      // After any resolution (success or error), ensure lists are fresh
      // This guarantees consistency if anything slipped through
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
    },
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteNoteRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
    },
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. PERFORMANCE MUTATION — optimistic update
// ─────────────────────────────────────────────────────────────────────────────

export interface UpdateNoteVariables {
  id: string
  data: UpdateNoteInput
}

interface UpdateNoteContext {
  previousDetail: NoteWithTags | undefined
  previousLists: [QueryKey, NoteWithTags[] | undefined][]
}

export function useUpdateNote() {
  const queryClient = useQueryClient()

  return useMutation<Note, Error, UpdateNoteVariables, UpdateNoteContext>({
    mutationFn: ({ id, data }) => updateNoteRequest(id, data),

    onMutate: async ({ id, data }) => {
      // Stop in-flight fetches for anything we're about to optimistically
      // overwrite. Without this, an earlier in-flight GET landing AFTER this
      // optimistic write would silently clobber it with stale data — a real
      // risk during fast typing, where several autosave ticks can overlap.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: noteKeys.detail(id) }),
        queryClient.cancelQueries({ queryKey: noteKeys.lists() }),
      ])

      const previousDetail = queryClient.getQueryData<NoteWithTags>(noteKeys.detail(id))
      // Plural getQueriesData: an unfiltered "All Notes" list and a
      // tag-filtered list can both be cached simultaneously. Snapshotting
      // only one specific key would leave the others un-rolled-back on error.
      const previousLists = queryClient.getQueriesData<NoteWithTags[]>({ queryKey: noteKeys.lists() })

      if (previousDetail) {
        queryClient.setQueryData<NoteWithTags>(noteKeys.detail(id), { ...previousDetail, ...data })
      }

      // Iterate through every cached list and manually update them
      previousLists.forEach(([queryKey, oldNotes]) => {
        if (!oldNotes) return

        // Extract the filters from the queryKey (e.g., ['notes', 'list', { isArchived: true }])
        const filters = queryKey[2] as NoteFilters | undefined
        const listExpectsArchived = filters?.isArchived === true

        // Determine the note's new archived status
        const newIsArchived = data.isArchived !== undefined
          ? data.isArchived
          : previousDetail?.isArchived ?? false

        if (listExpectsArchived !== newIsArchived) {
          // The state no longer matches the list (e.g., archiving while in Active view), so remove it instantly
          queryClient.setQueryData(queryKey, oldNotes.filter((n) => n.id !== id))
        } else {
          // It belongs in this list, so update its properties inline
          queryClient.setQueryData<NoteWithTags[]>(
            queryKey,
            oldNotes.map((n) => (n.id === id ? { ...n, ...data } : n))
          )
        }
      })

      return { previousDetail, previousLists }
    },

    onError: (_err, { id }, context) => {
      if (!context) return

      if (context.previousDetail) {
        queryClient.setQueryData(noteKeys.detail(id), context.previousDetail)
      }
      context.previousLists.forEach(([key, listData]) => {
        queryClient.setQueryData(key, listData)
      })
    },

    onSettled: (_data, _error, { id }) => {
      // Fires on success AND failure — always re-syncs with the server.
      // Safe to run on every autosave tick because the optimistic write
      // already rendered instantly: invalidateQueries' default
      // refetchType: 'active' updates the cache in place in the background,
      // it does not show a loading state or block the UI.
      queryClient.invalidateQueries({ queryKey: noteKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: noteKeys.lists() })
    },
  })
}