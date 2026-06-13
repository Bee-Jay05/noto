import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Routes requiring a valid session
const PROTECTED_PREFIXES = ['/notes']

// Routes that authenticated users should never see
const AUTH_PREFIXES = ['/login', '/signup']

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    // Hard fail — misconfigured environments should not serve traffic silently
    throw new Error(
      'Middleware: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required.'
    )
  }

  // Start with a pass-through response. The setAll callback below may replace
  // this reference with a new response — always return *this variable*, never
  // a locally constructed NextResponse.next() at the end of the function.
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        // Step 1: mutate the request so downstream middleware sees fresh cookies.
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))

        // Step 2: re-create the response from the mutated request so it carries
        // those cookies forward in the same request/response cycle.
        supabaseResponse = NextResponse.next({ request })

        // Step 3: write the refreshed cookies onto the response the browser gets.
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  // ─── CRITICAL ─────────────────────────────────────────────────────────────
  // Do NOT place any logic between createServerClient and getUser().
  // getUser() validates the JWT against the Supabase auth server and, when the
  // token is near expiry, refreshes it via the setAll callback above.
  //
  // getSession() is intentionally NOT used here. It reads the cookie without
  // server-side JWT validation, making it trivially forgeable and unsuitable
  // for auth-gating decisions.
  // ─────────────────────────────────────────────────────────────────────────
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  const isProtectedRoute = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))
  const isAuthRoute = AUTH_PREFIXES.some((p) => pathname.startsWith(p))

  // Unauthenticated user hitting a protected route → login with return destination
  if (!user && isProtectedRoute) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Authenticated user hitting an auth route → straight to the app
  if (user && isAuthRoute) {
    const notesUrl = request.nextUrl.clone()
    notesUrl.pathname = '/notes'
    notesUrl.search = ''
    return NextResponse.redirect(notesUrl)
  }

  // ─── CRITICAL ─────────────────────────────────────────────────────────────
  // Return supabaseResponse — NEVER NextResponse.next() at this point.
  // A fresh NextResponse.next() would discard any session-refresh cookies that
  // setAll wrote onto supabaseResponse, silently logging users out.
  // ─────────────────────────────────────────────────────────────────────────
  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match every route except:
     *   - Next.js internals  (_next/static, _next/image)
     *   - favicon.ico
     *   - Common static asset extensions
     *
     * This broad matcher is intentional: the middleware must run on every
     * navigable route so token refresh cookies are propagated regardless of
     * which page triggers the refresh.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}