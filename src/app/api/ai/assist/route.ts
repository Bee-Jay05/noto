import { NextRequest } from 'next/server'
import { apiError } from '@/lib/api/response'

export async function POST(request: NextRequest) {
  void request
  return apiError('The general AI assistant endpoint is not available yet.', 501)
}
