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

    const truncatedNoteText = noteText.length > 12000
      ? `${noteText.slice(0, 12000)}…`
      : noteText

    const stream = await genAI.models.generateContentStream(
      {
        model: 'gemini-flash-lite-latest',
        contents: `Summarize this note for its owner. Be concise, accurate, and useful.

Rules:
- Preserve important facts and main ideas.
- Use short paragraphs or bullets.
- Do not add information outside the note.
- Return only the summary.

Title: ${note.title}

Content:
${truncatedNoteText}`,
        config: {
          temperature: 0.2,
          maxOutputTokens: 700,
        },
      },
      {
        timeout_ms: 25000,
        retries: 0,
      }
    )

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.text
            if (text) controller.enqueue(encoder.encode(text))
          }
          controller.close()
        } catch (error) {
          console.error('[POST /api/ai/summarize stream]', error)
          controller.enqueue(encoder.encode('\n\nThe AI timed out or could not complete this request.'))
          controller.close()
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-RateLimit-Limit': String(rateLimit.limit),
        'X-RateLimit-Remaining': String(rateLimit.remaining),
      },
    })
  } catch (error) {
    console.error('[POST /api/ai/summarize]', error)
    return apiError('AI summarization failed', 500)
  }
}
