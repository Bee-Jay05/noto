// app/api/notes/route.ts
//
// GET  /api/notes  — list the authenticated user's notes, with filters
// POST /api/notes  — create a note, optionally with tag links (transactional)

import { NextRequest } from 'next/server'
import { and, asc, desc, eq, ilike, inArray } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db'
import { boardColumns, notes, noteTags, tags } from '@/lib/db/schema'
import { apiSuccess, apiError } from '@/lib/api/response'
import { getAuthenticatedUser } from '@/lib/api/auth'
import { isStickyColorName, isValidUUID, mapNoteFields, mapNoteWithTags, mapTagRow } from '@/lib/api/notes'
import { STICKY_COLORS } from '@/types'
import type { JSONContent, NoteWithTags, SortOption, StickyColorName, Tag } from '@/types'

const VALID_SORTS: readonly SortOption[] = ['newest', 'oldest', 'updated', 'alphabetical']

function isSortOption(value: string | null): value is SortOption {
  return value !== null && (VALID_SORTS as readonly string[]).includes(value)
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/notes
//
// Query params:
//   tags        comma-separated tag UUIDs — AND logic (note must have ALL)
//   search      ILIKE on title only (full-text search over content lives at
//               the dedicated tsvector-backed /api/notes/search endpoint)
//   isPinned    'true' | 'false'
//   isArchived  'true' | 'false' — defaults to false (archived hidden by default)
//   sort        'newest' | 'oldest' | 'updated' | 'alphabetical' — default 'newest'
// ─────────────────────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)
    if (errorResponse) return errorResponse

    const params = request.nextUrl.searchParams
    const tagsParam = params.get('tags')
    const search = params.get('search')?.trim()
    const isPinnedParam = params.get('isPinned')
    const isArchivedParam = params.get('isArchived')
    const sort: SortOption = isSortOption(params.get('sort')) ? (params.get('sort') as SortOption) : 'newest'

    const conditions = [eq(notes.userId, user.id)]

    // ── AND-logic tag filter ────────────────────────────────────────────────
    // Drizzle (and PostgREST) have no single-query "note has ALL of these
    // tags" filter, so this resolves in two steps:
    //   1. Find every note_id that has ANY of the requested tags.
    //   2. Keep only note_ids whose matched-tag count equals the number of
    //      tags requested — i.e. it has ALL of them.
    // For a personal notes app this is one cheap extra query. If tag sets
    // grow large, this becomes a single query with a HAVING COUNT(*) clause
    // (see Improvements & Next Iterations).
    if (tagsParam) {
      const tagIds = tagsParam.split(',').map((t) => t.trim()).filter(isValidUUID)
      if (tagIds.length === 0) return apiSuccess<NoteWithTags[]>([])

      const matches = await db
        .select({ noteId: noteTags.noteId, tagId: noteTags.tagId })
        .from(noteTags)
        .where(inArray(noteTags.tagId, tagIds))

      const matchCounts = new Map<string, number>()
      for (const row of matches) {
        matchCounts.set(row.noteId, (matchCounts.get(row.noteId) ?? 0) + 1)
      }

      const matchingNoteIds = [...matchCounts.entries()]
        .filter(([, count]) => count === tagIds.length)
        .map(([noteId]) => noteId)

      if (matchingNoteIds.length === 0) return apiSuccess<NoteWithTags[]>([])
      conditions.push(inArray(notes.id, matchingNoteIds))
    }

    if (search) conditions.push(ilike(notes.title, `%${search}%`))

    if (isPinnedParam !== null) conditions.push(eq(notes.isPinned, isPinnedParam === 'true'))

    // Hide archived unless ?isArchived=true is explicitly requested.
    conditions.push(eq(notes.isArchived, isArchivedParam === 'true'))

    // Pinned notes always surface first, regardless of the chosen sort —
    // matches the "Pinned" section in List View.
    const orderBy = [desc(notes.isPinned)]
    switch (sort) {
      case 'oldest':
        orderBy.push(asc(notes.createdAt))
        break
      case 'updated':
        orderBy.push(desc(notes.updatedAt))
        break
      case 'alphabetical':
        orderBy.push(asc(notes.title))
        break
      default:
        orderBy.push(desc(notes.createdAt))
    }

    const rows = await db.query.notes.findMany({
      where: and(...conditions),
      with: { noteTags: { with: { tag: true } } },
      orderBy,
    })

    return apiSuccess<NoteWithTags[]>(rows.map(mapNoteWithTags))
  } catch (err) {
    console.error('[GET /api/notes] unexpected error:', err)
    return apiError('Internal server error', 500)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/notes
//
// Body: { title?, content?, color?, boardColumnId?, tagIds? }  (CreateNoteInput)
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)
    if (errorResponse) return errorResponse

    const rawBody: unknown = await request.json().catch(() => null)
    if (typeof rawBody !== 'object' || rawBody === null) {
      return apiError('Request body must be a JSON object', 400)
    }
    const body = rawBody as Record<string, unknown>

    // ── title ──────────────────────────────────────────────────────────────
    if (body.title !== undefined && typeof body.title !== 'string') {
      return apiError('title must be a string', 400)
    }
    const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : 'Untitled'

    // ── content ────────────────────────────────────────────────────────────
    if (
      body.content !== undefined &&
      (typeof body.content !== 'object' || body.content === null || Array.isArray(body.content))
    ) {
      return apiError('content must be a Tiptap JSON object', 400)
    }
    const content = (body.content ?? null) as JSONContent | null

    // ── color ──────────────────────────────────────────────────────────────
    if (body.color !== undefined && !isStickyColorName(body.color)) {
      return apiError(`color must be one of: ${Object.keys(STICKY_COLORS).join(', ')}`, 400)
    }
    const color: StickyColorName = isStickyColorName(body.color) ? body.color : 'default'

    // ── boardColumnId ──────────────────────────────────────────────────────
    let boardColumnId: string | undefined
    if (body.boardColumnId !== undefined) {
      if (typeof body.boardColumnId !== 'string' || !isValidUUID(body.boardColumnId)) {
        return apiError('boardColumnId must be a valid UUID', 400)
      }
      boardColumnId = body.boardColumnId
    }

    // ── tagIds ─────────────────────────────────────────────────────────────
    let tagIds: string[] = []
    if (body.tagIds !== undefined) {
      if (
        !Array.isArray(body.tagIds) ||
        !body.tagIds.every((t): t is string => typeof t === 'string' && isValidUUID(t))
      ) {
        return apiError('tagIds must be an array of UUIDs', 400)
      }
      tagIds = body.tagIds
    }

    // ── Ownership checks — prevent cross-tenant references ──────────────────
    if (boardColumnId) {
      const column = await db.query.boardColumns.findFirst({
        where: and(eq(boardColumns.id, boardColumnId), eq(boardColumns.userId, user.id)),
        columns: { id: true },
      })
      if (!column) return apiError('boardColumnId does not exist or is not yours', 400)
    }

    let validatedTags: Tag[] = []
    if (tagIds.length > 0) {
      const tagRows = await db.query.tags.findMany({
        where: and(eq(tags.userId, user.id), inArray(tags.id, tagIds)),
      })
      if (tagRows.length !== tagIds.length) {
        return apiError('One or more tagIds do not exist or are not yours', 400)
      }
      validatedTags = tagRows.map(mapTagRow)
    }

    // ── Insert note + tag links atomically ───────────────────────────────────
    // db.transaction gives a real BEGIN/COMMIT/ROLLBACK: if the noteTags
    // insert fails, the note insert rolls back too — no orphaned note, no
    // compensating-delete logic needed.
    const inserted = await db.transaction(async (tx) => {
      const [note] = await tx
        .insert(notes)
        .values({
          userId: user.id,
          title,
          content,
          color,
          boardColumnId: boardColumnId ?? null,
        })
        .returning()

      if (validatedTags.length > 0) {
        await tx.insert(noteTags).values(
          validatedTags.map((tag) => ({ noteId: note.id, tagId: tag.id }))
        )
      }

      return note
    })

    const note: NoteWithTags = { ...mapNoteFields(inserted), tags: validatedTags }
    return apiSuccess<NoteWithTags>(note, 201)
  } catch (err) {
    console.error('[POST /api/notes] unexpected error:', err)
    return apiError('Internal server error', 500)
  }
}