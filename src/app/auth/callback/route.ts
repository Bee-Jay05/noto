import { NextResponse, NextRequest } from 'next/server'

import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const code = searchParams.get('code')

  const redirectTo =
    searchParams.get('redirectTo') ?? '/notes'

  const safeRedirect =
    redirectTo.startsWith('/') &&
    !redirectTo.startsWith('//')
      ? redirectTo
      : '/notes'

  if (code) {
    const supabase = await createClient()

    const { error } =
      await supabase.auth.exchangeCodeForSession(
        code
      )

    if (!error) {
      return NextResponse.redirect(
        `${origin}${safeRedirect}`
      )
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=oauth_error`
  )
}
