// app/(auth)/login/page.tsx
//
// Server Component — handles searchParams (async in Next.js 15) and passes
// values as props to the Client Component form. This avoids useSearchParams()
// in a Client Component, which would require an explicit Suspense boundary.

import type { Metadata } from 'next'
import LoginForm from '@/app/(auth)/login/LoginForm'

export const metadata: Metadata = { title: 'Sign in' }

type Props = {
  searchParams: Promise<{
    redirectTo?: string
    error?: string
  }>
}

export default async function LoginPage({ searchParams }: Props) {
  const { redirectTo = '/notes', error } = await searchParams

  // Sanitize the redirectTo to prevent open redirect via the query param.
  // Only allow relative paths originating from this app.
  const safeRedirect =
    redirectTo.startsWith('/') && !redirectTo.startsWith('//')
      ? redirectTo
      : '/notes'

  // The callback route sets ?error=oauth_error when OAuth exchange fails.
  // Translate that code into a human-readable message here (server-side)
  // rather than letting raw error codes reach the UI.
  const oauthError =
    error === 'oauth_error'
      ? 'Google sign-in failed. Please try again or use email.'
      : undefined

  return <LoginForm redirectTo={safeRedirect} oauthError={oauthError} />
}