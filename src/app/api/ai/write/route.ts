import { NextRequest } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { createClient } from '@/lib/supabase/server'
import { getAuthenticatedUser } from '@/lib/api/auth'
import { db } from '@/lib/db'
import { notes } from '@/lib/db/schema'
import { apiError, apiSuccess } from '@/lib/api/response'
import { genAI } from '@/lib/ai/gemini'
import { checkAiRateLimit } from '@/lib/api/rate-limit'
import { isValidUUID } from '@/lib/api/notes'

const ACTIONS = [
  'improve',
  'expand',
  'shorten',
  'rewrite',
  'continue',
  'change-tone',
] as const

type WritingAction = (typeof ACTIONS)[number]

const ACTION_INSTRUCTIONS: Record<WritingAction, string> = {
  improve:
    'Improve clarity, grammar, sentence structure, and overall flow while preserving the original meaning and voice.',

  expand:
    'Expand the text with relevant detail and explanation. Preserve the original meaning and do not introduce unsupported claims.',

  shorten:
    'Make the text more concise while preserving all essential information and meaning.',

  rewrite:
    'Rewrite the text with different wording while preserving its original meaning.',

  continue:
    'Continue writing naturally from the supplied text. Maintain its tone, context, and writing style. Return the supplied text together with the continuation.',

  'change-tone':
    'Rewrite the text using the requested tone while preserving its meaning.',
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)

    if (errorResponse) return errorResponse

    const rawBody: unknown = await request.json().catch(() => null)

    if (
      typeof rawBody !== 'object' ||
      rawBody === null ||
      Array.isArray(rawBody)
    ) {
      return apiError('Request body must be a JSON object', 400)
    }

    const body = rawBody as Record<string, unknown>

    if (typeof body.noteId !== 'string' || !isValidUUID(body.noteId)) {
      return apiError('A valid noteId is required', 400)
    }

    if (
      typeof body.text !== 'string' ||
      !body.text.trim() ||
      body.text.length > 12000
    ) {
      return apiError('Text must contain between 1 and 12,000 characters', 400)
    }

    if (
      typeof body.action !== 'string' ||
      !ACTIONS.includes(body.action as WritingAction)
    ) {
      return apiError('Invalid writing action', 400)
    }

    const action = body.action as WritingAction

    let tone = ''

    if (action === 'change-tone') {
      if (
        typeof body.tone !== 'string' ||
        !body.tone.trim() ||
        body.tone.length > 100
      ) {
        return apiError('A valid tone is required', 400)
      }

      tone = body.tone.trim()
    }

    const [note] = await db
      .select({ id: notes.id })
      .from(notes)
      .where(and(eq(notes.id, body.noteId), eq(notes.userId, user.id)))
      .limit(1)

    if (!note) {
      return apiError('Note not found', 404)
    }

    const rateLimit = await checkAiRateLimit(user.id)

    if (!rateLimit.allowed) {
      return apiError(
        'Daily AI request limit reached. Try again tomorrow.',
        429
      )
    }

    const instruction =
      action === 'change-tone'
        ? `${ACTION_INSTRUCTIONS[action]} The requested tone is: ${tone}.`
        : ACTION_INSTRUCTIONS[action]

    const stream = await genAI.models.generateContentStream(
      {
        model: 'gemini-flash-lite-latest',
        contents: `You are a writing assistant inside a note-taking app.

Task:
${instruction}

Rules:
- Return only the resulting text.
- Do not include explanations or labels.
- Preserve facts and formatting where practical.

Text:
${body.text}`,
        config: {
          temperature: action === 'continue' ? 0.5 : 0.25,
          maxOutputTokens: 1000,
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
          console.error('[POST /api/ai/write stream]', error)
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
    console.error('[POST /api/ai/write]', error)
    return apiError('AI writing request failed', 500)
  }
}
