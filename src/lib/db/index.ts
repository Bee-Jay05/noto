// lib/db/index.ts
//
// Drizzle + postgres.js client. This is the PRIMARY data access layer for
// all route handlers. Supabase SSR (lib/supabase/server.ts) is used ONLY for
// auth — never for queries. RLS stays enabled on every table as a backstop;
// this connection (via DATABASE_URL, the `postgres` role) bypasses it as
// table owner, so the `eq(table.userId, user.id)` clauses in every query are
// the actual enforcement.

import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('Missing required environment variable: DATABASE_URL')
}

// ── Connection singleton ────────────────────────────────────────────────────
// Next.js dev mode hot-reloads modules on every file save. Without caching the
// client on `globalThis`, each reload opens a NEW connection pool and the old
// one is never closed — Supabase's free tier caps total connections at 60
// across your whole project, so this exhausts it within minutes of active dev.
const globalForDb = globalThis as unknown as {
  __dbClient?: ReturnType<typeof postgres>
}

const client =
  globalForDb.__dbClient ??
  postgres(connectionString, {
    // REQUIRED if DATABASE_URL points at Supabase's port-6543 "Transaction"
    // pooler (PgBouncer in transaction mode). PgBouncer doesn't pin a session
    // to one backend connection, so a named prepared statement created by one
    // statement can be served by a different backend on the next — Postgres
    // then throws "prepared statement \"...\" does not exist". Disabling
    // `prepare` avoids named statements entirely. If you move DATABASE_URL to
    // the port-5432 session pooler or a direct connection, this can be
    // removed (and prepared statements will improve perf slightly).
    prepare: false,

    // One connection per serverless function instance. Supabase free tier's
    // 60-connection cap is shared across every concurrent instance of your
    // app — keep this low.
    max: 1,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForDb.__dbClient = client
}

export const db = drizzle(client, { schema })