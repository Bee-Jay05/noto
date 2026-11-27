
import { NextResponse } from 'next/server'
import { genAI } from '@/lib/ai/gemini'
import { createClient } from '@/lib/supabase/server'
import { getAuthenticatedUser } from '@/lib/api/auth'

export async function GET() {
  try {
    const supabase = await createClient()
    const { errorResponse } = await getAuthenticatedUser(supabase)

    if (errorResponse) return errorResponse

    const response = await genAI.interactions.create({
      model: 'gemini-3.8-flash',
      input: 'Reply with exactly: Gemini connection successful.',
    })

    return NextResponse.json({
      success: true,
      message: response.output_text,
    })
  } catch (error) {
    console.error('[GET /api/ai/test]', error)

    return NextResponse.json(
      { success: false, error: 'Gemini connection failed' },
      { status: 500 }
    )
  }
}
