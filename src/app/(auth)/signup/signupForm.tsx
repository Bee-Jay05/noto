
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'

import { createClient } from '@/lib/supabase/client'
import { AppLogo, GoogleIcon } from '../_components/Auth-shared'

export default function SignupForm() {
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const rules = {
    length: password.length >= 8,
    number: /\d/.test(password),
    uppercase: /[A-Z]/.test(password),
    symbol: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault()

    setLoading(true)
    setError(null)
    setSuccess(false)

    const origin = window.location.origin

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback?redirectTo=${encodeURIComponent('/notes')}`,
      },
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    setSuccess(true)
  }

  async function handleGoogleSignUp() {
    setGoogleLoading(true)
    setError(null)

    const origin = window.location.origin

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${origin}/auth/callback?redirectTo=${encodeURIComponent('/notes')}`,
      },
    })

    if (error) {
      setGoogleLoading(false)
      setError(error.message)
    }
  }

  return (
    <div className="w-full">
      <div className="space-y-8">

        {/* Header */}
        <div className="space-y-2">
          <AppLogo />

          <h1 className="text-3xl font-semibold tracking-tight">
            Create your account
          </h1>

          <p className="text-sm text-muted-foreground">
            Start organizing your thoughts
          </p>
        </div>

        {/* Error */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Email verification success */}
        {success && (
          <Alert>
            <AlertDescription>
              Check your email to verify your account.
            </AlertDescription>
          </Alert>
        )}

        {/* Email signup */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="email">
              Email
            </Label>

            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">
              Password
            </Label>

            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 pr-10"
                required
                minLength={8}
              />

              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Password requirements */}
          <div className="space-y-1 text-xs">
            <p className={rules.length ? 'text-green-600' : 'text-muted-foreground'}>
              At least 8 characters
            </p>

            <p className={rules.uppercase ? 'text-green-600' : 'text-muted-foreground'}>
              One uppercase letter
            </p>

            <p className={rules.number ? 'text-green-600' : 'text-muted-foreground'}>
              One number
            </p>

            <p className={rules.symbol ? 'text-green-600' : 'text-muted-foreground'}>
              One symbol
            </p>
          </div>

          <Button
            type="submit"
            className="w-full h-11 mt-4"
            disabled={loading || googleLoading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative">
          <Separator />

          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-xs text-muted-foreground">
            or
          </span>
        </div>

        {/* Google signup */}
        <Button
          type="button"
          variant="outline"
          className="w-full h-11"
          onClick={handleGoogleSignUp}
          disabled={loading || googleLoading}
        >
          {googleLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting...
            </>
          ) : (
            <>
              <GoogleIcon size={18} />
              <span className="ml-2">
                Continue with Google
              </span>
            </>
          )}
        </Button>

        {/* Bottom link */}
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-foreground hover:underline"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  )
}
