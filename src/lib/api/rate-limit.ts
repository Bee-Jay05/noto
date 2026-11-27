
import { sql } from 'drizzle-orm'
import { db } from '@/lib/db'

const DAILY_AI_LIMIT = 20

type RateLimitResult =
  | {
      allowed: true
      remaining: number
      limit: number
    }
  | {
      allowed: false
      remaining: 0
      limit: number
    }

export async function checkAiRateLimit(
  userId: string
): Promise<RateLimitResult> {
  const result = await db.execute(sql`
    INSERT INTO ai_usage (user_id, date, count)
    VALUES (${userId}, CURRENT_DATE, 1)
    ON CONFLICT (user_id, date)
    DO UPDATE SET count = ai_usage.count + 1
    WHERE ai_usage.count < ${DAILY_AI_LIMIT}
    RETURNING count
  `)

  const count = Number(result[0]?.count)

  if (!result.length) {
    return {
      allowed: false,
      remaining: 0,
      limit: DAILY_AI_LIMIT,
    }
  }

  return {
    allowed: true,
    remaining: DAILY_AI_LIMIT - count,
    limit: DAILY_AI_LIMIT,
  }
}
