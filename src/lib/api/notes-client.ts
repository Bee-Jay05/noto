// lib/api/notes-client.ts
//
// Browser-side fetch layer for /api/notes. Consumed only by hooks/useNotes.ts
// — components call the hooks, never these functions directly, so every
// caching/invalidation/optimistic-update decision stays in one place.
//
// Distinct from lib/api/notes.ts (server-side: DB row -> API type mapping,
// used inside the route handlers, imports Drizzle). Same directory,
// different runtime — keep them separate or Drizzle ends up in the client
// bundle.

import type { JSONContent } from '@tiptap/core'
import type {
  ApiResponse,
  CreateNoteInput,
  Note,
  NoteFilters,
  NoteWithTags,
  UpdateNoteInput,
} from '@/types'
import { isApiError } from '@/types'

export interface NoteSearchResult {
  id: string
  title: string
  content: JSONContent | null
  isPinned: boolean
  isArchived: boolean
  updatedAt: string | null
}

async function parseResponse<T>(res: Response): Promise<T> {
  let body: ApiResponse<T>
  try {
    body = await res.json()
  } catch {
    // Non-JSON body: an infra-level failure (502/504, proxy timeout) that
    // never reached our route handlers' try/catch.
    throw new Error(`Request failed with status ${res.status}`)
  }

  if (isApiError(body)) throw new Error(body.error)
  return body.data
}

function buildNotesQueryString(filters?: NoteFilters): string {
  if (!filters) return ''

  const params = new URLSearchParams()
  if (filters.tagIds?.length) params.set('tags', filters.tagIds.join(','))
  if (filters.isPinned !== undefined) params.set('isPinned', String(filters.isPinned))
  if (filters.isArchived !== undefined) params.set('isArchived', String(filters.isArchived))
  if (filters.sort) params.set('sort', filters.sort)
  if (filters.search) params.set('search', filters.search)

  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export async function fetchNotes(filters?: NoteFilters): Promise<NoteWithTags[]> {
  const res = await fetch(`/api/notes${buildNotesQueryString(filters)}`)
  return parseResponse<NoteWithTags[]>(res)
}

export async function fetchNote(id: string): Promise<NoteWithTags> {
  const res = await fetch(`/api/notes/${id}`)
  return parseResponse<NoteWithTags>(res)
}

export async function createNoteRequest(input: CreateNoteInput): Promise<NoteWithTags> {
  const res = await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return parseResponse<NoteWithTags>(res)
}

// Returns `Note`, not `NoteWithTags` — the PATCH route never touches tag
// associations (see app/api/notes/[id]/route.ts). hooks/useNotes.ts handles
// merging this back into the cached NoteWithTags entry.
export async function updateNoteRequest(id: string, input: UpdateNoteInput): Promise<Note> {
  const res = await fetch(`/api/notes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return parseResponse<Note>(res)
}

export async function deleteNoteRequest(id: string): Promise<{ id: string }> {
  const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' })
  return parseResponse<{ id: string }>(res)
}

export async function searchNotes(query: string): Promise<NoteSearchResult[]> {
  const params = new URLSearchParams({ q: query })

  const res = await fetch(`/api/notes/search?${params.toString()}`)

  return parseResponse<NoteSearchResult[]>(res)
}