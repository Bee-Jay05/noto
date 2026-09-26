// app/api/notes/[id]/route.ts
//
// GET    /api/notes/:id  — single note with tags
// PATCH  /api/notes/:id  — partial update (whitelisted fields only)
// DELETE /api/notes/:id  — hard delete (note_tags cascade automatically)

import { NextRequest } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db'
import { boardColumns, notes } from '@/lib/db/schema'
import { apiSuccess, apiError } from '@/lib/api/response'
import { getAuthenticatedUser } from '@/lib/api/auth'
import { isStickyColorName, isValidUUID, mapNoteFields, mapNoteWithTags } from '@/lib/api/notes'
import { STICKY_COLORS } from '@/types'
import type { JSONContent, Note, NoteWithTags } from '@/types'

interface RouteParams {
  params: Promise<{ id: string }>
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/notes/:id
// ─────────────────────────────────────────────────────────────────────────────
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    if (!isValidUUID(id)) return apiError('Invalid note ID', 400)

    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)
    if (errorResponse) return errorResponse

    const row = await db.query.notes.findFirst({
      where: and(eq(notes.id, id), eq(notes.userId, user.id)),
      with: { noteTags: { with: { tag: true } } },
    })

    // No row = either the note doesn't exist, or it belongs to another user.
    // Both return 404 — a 403 here would confirm the ID belongs to *someone*,
    // leaking information about other users' data.
    if (!row) return apiError('Note not found', 404)

    return apiSuccess<NoteWithTags>(mapNoteWithTags(row))
  } catch (err) {
    console.error('[GET /api/notes/:id] unexpected error:', err)
    return apiError('Internal server error', 500)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/notes/:id
//
// Body: Partial<UpdateNoteInput> — only whitelisted fields below are
// honored. Tags are NOT managed here (see /api/notes/:id/tags, Phase 9).
// ─────────────────────────────────────────────────────────────────────────────
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    if (!isValidUUID(id)) return apiError('Invalid note ID', 400)

    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)
    if (errorResponse) return errorResponse

    const rawBody: unknown = await request.json().catch(() => null)
    if (typeof rawBody !== 'object' || rawBody === null) {
      return apiError('Request body must be a JSON object', 400)
    }
    const body = rawBody as Record<string, unknown>

    // Whitelisting field-by-field — rather than spreading `body` into the
    // update — is what makes UpdateNoteInput's exclusion of id/userId/
    // createdAt actually enforced. Typed against $inferInsert so each
    // assignment below is checked against the real column type.
    const update: Partial<typeof notes.$inferInsert> = {}

    if ('title' in body) {
      if (typeof body.title !== 'string' || !body.title.trim()) {
        return apiError('title must be a non-empty string', 400)
      }
      update.title = body.title.trim()
    }

    if ('content' in body) {
      if (typeof body.content !== 'object' || body.content === null || Array.isArray(body.content)) {
        return apiError('content must be a Tiptap JSON object', 400)
      }
      update.content = body.content as JSONContent
    }

    if ('color' in body) {
      if (!isStickyColorName(body.color)) {
        return apiError(`color must be one of: ${Object.keys(STICKY_COLORS).join(', ')}`, 400)
      }
      update.color = body.color
    }

    if ('isPinned' in body) {
      if (typeof body.isPinned !== 'boolean') return apiError('isPinned must be a boolean', 400)
      update.isPinned = body.isPinned
    }

    if ('isArchived' in body) {
      if (typeof body.isArchived !== 'boolean') return apiError('isArchived must be a boolean', 400)
      update.isArchived = body.isArchived
    }

    if ('boardPosition' in body) {
      if (
        typeof body.boardPosition !== 'number' ||
        !Number.isInteger(body.boardPosition) ||
        body.boardPosition < 0
      ) {
        return apiError('boardPosition must be a non-negative integer', 400)
      }
      update.boardPosition = body.boardPosition
    }

    if ('wordCount' in body) {
      if (typeof body.wordCount !== 'number' || !Number.isInteger(body.wordCount) || body.wordCount < 0) {
        return apiError('wordCount must be a non-negative integer', 400)
      }
      update.wordCount = body.wordCount
    }

    if ('boardColumnId' in body) {
      if (body.boardColumnId === null) {
        update.boardColumnId = null
      } else {
        if (typeof body.boardColumnId !== 'string' || !isValidUUID(body.boardColumnId)) {
          return apiError('boardColumnId must be a valid UUID or null', 400)
        }

        const column = await db.query.boardColumns.findFirst({
          where: and(eq(boardColumns.id, body.boardColumnId), eq(boardColumns.userId, user.id)),
          columns: { id: true },
        })
        if (!column) return apiError('boardColumnId does not exist or is not yours', 400)

        update.boardColumnId = body.boardColumnId
      }
    }

    if (Object.keys(update).length === 0) {
      return apiError('No valid fields to update', 400)
    }

    // updated_at has no DB-level auto-update trigger — defaultNow() only
    // fires on INSERT. Without this line, "last updated" sort and the
    // freshness indicator (Phase 11.1) would never change after a note's
    // first save.
    update.updatedAt = new Date()

    const [updated] = await db
      .update(notes)
      .set(update)
      .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
      .returning()

    if (!updated) return apiError('Note not found', 404)

    // Tags are unaffected by this endpoint. Returning Note — not
    // NoteWithTags — avoids an extra query on every autosave tick (PATCH
    // fires ~every 800ms while editing). The client should merge this into
    // its cached NoteWithTags entry, preserving the existing `tags` array.
    return apiSuccess<Note>(mapNoteFields(updated))
  } catch (err) {
    console.error('[PATCH /api/notes/:id] unexpected error:', err)
    return apiError('Internal server error', 500)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/notes/:id
// ─────────────────────────────────────────────────────────────────────────────
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    if (!isValidUUID(id)) return apiError('Invalid note ID', 400)

    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)
    if (errorResponse) return errorResponse

    // note_tags rows cascade-delete via onDelete: 'cascade' on both FKs —
    // no manual junction cleanup needed.
    const [deleted] = await db
      .delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
      .returning({ id: notes.id })

    if (!deleted) return apiError('Note not found', 404)

    return apiSuccess<{ id: string }>({ id: deleted.id })
  } catch (err) {
    console.error('[DELETE /api/notes/:id] unexpected error:', err)
    return apiError('Internal server error', 500)
  }
}