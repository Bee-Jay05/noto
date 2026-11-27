
import { NextResponse } from 'next/server'
import { genAI } from '@/lib/ai/gemini'
import { createClient } from '@/lib/supabase/server'
import { getAuthenticatedUser } from '@/lib/api/auth'
import { checkAiRateLimit } from '@/lib/api/rate-limit'

export async function GET() {
  try {
    const supabase = await createClient()
    const { user, errorResponse } = await getAuthenticatedUser(supabase)

    if (errorResponse) return errorResponse

    // Enforce the shared daily AI request limit.
    const rateLimit = await checkAiRateLimit(user.id)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Daily AI request limit reached. Try again tomorrow.',
          limit: rateLimit.limit,
          remaining: rateLimit.remaining,
        },
        { status: 429 }
      )
    }

    const response = await genAI.interactions.create({
      model: 'gemini-3.8-flash',
      input: 'Reply with exactly: Gemini connection successful.',
    })

    return NextResponse.json({
      success: true,
      message: response.output_text,
      usage: {
        limit: rateLimit.limit,
        remaining: rateLimit.remaining,
      },
    })
  } catch (error) {
    console.error('[GET /api/ai/test]', error)

    return NextResponse.json(
      { success: false, error: 'AI request failed' },
      { status: 500 }
    )
  }
}
