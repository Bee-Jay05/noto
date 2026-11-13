
import { NextRequest } from 'next/server'
import { and, desc, eq, sql } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db'
import { notes } from '@/lib/db/schema'
import { apiSuccess, apiError } from '@/lib/api/response'
import { getAuthenticatedUser } from '@/lib/api/auth'

const MAX_QUERY_LENGTH = 200
const MAX_RESULTS = 10

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)

    if (errorResponse) return errorResponse

    const query = request.nextUrl.searchParams.get('q')?.trim() ?? ''

    if (!query) {
      return apiSuccess([])
    }

    if (query.length > MAX_QUERY_LENGTH) {
      return apiError(
        `Search query must not exceed ${MAX_QUERY_LENGTH} characters`,
        400
      )
    }

    const tsQuery = sql`websearch_to_tsquery('english', ${query})`

    const results = await db
      .select({
        id: notes.id,
        title: notes.title,
        content: notes.content,
        isPinned: notes.isPinned,
        isArchived: notes.isArchived,
        updatedAt: notes.updatedAt,
        rank: sql<number>`ts_rank(search_vector, ${tsQuery})`,
      })
      .from(notes)
      .where(
        and(
          eq(notes.userId, user.id),
          sql`search_vector @@ ${tsQuery}`
        )
      )
      .orderBy(
        desc(sql`ts_rank(search_vector, ${tsQuery})`),
        desc(notes.updatedAt)
      )
      .limit(MAX_RESULTS)

    const data = results.map(({ rank: _rank, updatedAt, ...note }) => ({
      ...note,
      isPinned: note.isPinned ?? false,
      isArchived: note.isArchived ?? false,
      updatedAt: updatedAt?.toISOString() ?? null,
    }))

    return apiSuccess(data)
  } catch (err) {
    console.error('[GET /api/notes/search] unexpected error:', err)
    return apiError('Internal server error', 500)
  }
}
