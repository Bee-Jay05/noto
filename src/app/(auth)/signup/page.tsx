import type { Metadata } from 'next'
import SignupForm from '@/app/(auth)/signup/signupForm'

export const metadata: Metadata = {
  title: 'Sign up',
}

export default function SignupPage() {
  return <SignupForm />
}