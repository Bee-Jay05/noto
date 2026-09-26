// lib/api/auth.ts
//
// Every route handler's first real step: validate the session via Supabase
// Auth, then use `user.id` to scope every Drizzle query. Supabase is used
// ONLY for this — not for data access (see lib/db/index.ts).

import { NextResponse } from 'next/server'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { apiError } from '@/lib/api/response'
import type { ApiError } from '@/types'

type AuthResult =
  | { user: User; errorResponse: null }
  | { user: null; errorResponse: NextResponse<ApiError> }

/**
 * Uses getUser() — NOT getSession() — because getUser() re-validates the JWT
 * against the Supabase auth server on every call. getSession() trusts the
 * cookie's claims without verification and is unsafe for authorization
 * decisions (same rule as middleware.ts).
 */
export async function getAuthenticatedUser(supabase: SupabaseClient): Promise<AuthResult> {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    return { user: null, errorResponse: apiError('Unauthorized', 401) }
  }

  return { user: data.user, errorResponse: null }
}