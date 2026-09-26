// lib/api/responses.ts
//
// Every route handler returns through these two helpers. The shape matches
// ApiResponse<T> = ApiSuccess<T> | ApiError from @/types, so the frontend's
// `isApiError()` type guard works against every endpoint uniformly.

import { NextResponse } from 'next/server'
import type { ApiError, ApiSuccess } from '@/types'

export function apiSuccess<T>(data: T, status = 200): NextResponse<ApiSuccess<T>> {
  return NextResponse.json({ data, error: null }, { status })
}

export function apiError(message: string, status: number): NextResponse<ApiError> {
  return NextResponse.json({ data: null, error: message, code: status }, { status })
}