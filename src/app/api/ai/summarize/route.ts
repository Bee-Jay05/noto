import { NextRequest } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { getAuthenticatedUser } from '@/lib/api/auth'
import { db } from '@/lib/db'
import { notes } from '@/lib/db/schema'
import { apiError, apiSuccess } from '@/lib/api/response'
import { genAI } from '@/lib/ai/gemini'
import { checkAiRateLimit } from '@/lib/api/rate-limit'
import { extractTextFromTiptap } from '@/lib/ai/extract-text'
import { isValidUUID } from '@/lib/api/notes'

export async function POST(request: NextRequest) {
  try {
    // Authenticate the user.
    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)

    if (errorResponse) return errorResponse

    // Validate the request body.
    const rawBody: unknown = await request.json().catch(() => null)

    if (typeof rawBody !== 'object' || rawBody === null || Array.isArray(rawBody)) {
      return apiError('Request body must be a JSON object', 400)
    }

    const body = rawBody as Record<string, unknown>

    if (typeof body.noteId !== 'string' || !isValidUUID(body.noteId)) {
      return apiError('A valid noteId is required', 400)
    }

    // Fetch only a note belonging to the authenticated user.
    const [note] = await db
      .select({
        id: notes.id,
        title: notes.title,
        content: notes.content,
      })
      .from(notes)
      .where(
        and(
          eq(notes.id, body.noteId),
          eq(notes.userId, user.id)
        )
      )
      .limit(1)

    if (!note) {
      return apiError('Note not found', 404)
    }

    // Convert Tiptap JSON into readable text.
    const noteText = extractTextFromTiptap(note.content)

    if (!noteText) {
      return apiError('This note has no content to summarize', 400)
    }

    // Enforce the shared daily AI request limit.
    const rateLimit = await checkAiRateLimit(user.id)

    if (!rateLimit.allowed) {
      return apiError('Daily AI request limit reached. Try again tomorrow.', 429)
    }

    // Generate the summary.
    const response = await genAI.interactions.create({
      model: 'gemini-3.8-flash',
      input: `You are an assistant inside Noted, a personal note-taking application.

Summarize the following note accurately.

Instructions:
- Preserve the main ideas and important details.
- Remove repetition and unnecessary wording.
- Use clear, natural language.
- Organize the summary into short paragraphs or bullet points when appropriate.
- Do not introduce information that is not present in the original note.
- Keep the summary concise but informative.
- Return only the summary, without introductory phrases.

Note title: ${note.title}

Note content:
${noteText}`,
    })

    const summary = response.output_text?.trim()

    if (!summary) {
      return apiError('The AI could not generate a summary. Try again.', 502)
    }

    return apiSuccess({
      summary,
      usage: {
        limit: rateLimit.limit,
        remaining: rateLimit.remaining,
      },
    })
  } catch (error) {
    console.error('[POST /api/ai/summarize]', error)
    return apiError('AI summarization failed', 500)
  }
}
