// lib/api/notes.ts
//
// Shared between app/api/notes/route.ts and app/api/notes/[id]/route.ts.
//
// Because Drizzle's $inferSelect already returns camelCase fields matching
// Note/Tag in @/types, these mappers are thin: they handle the two places
// Drizzle's inferred types diverge from the wire contract —
//   1. timestamp columns: Date (Drizzle) -> ISO string (Note/Tag)
//   2. `color`: the DB default '#FAFAFA' isn't a valid StickyColorName key
//      (those are names like 'yellow' | 'default', not hex codes) — any
//      unrecognized value is coerced to 'default'.

import type { JSONContent } from '@tiptap/core'
import { STICKY_COLORS } from '@/types'
import type { Note, NoteWithTags, StickyColorName, Tag } from '@/types'
import type { notes, tags } from '@/lib/db/schema'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Run before any query that interpolates an `id` param — Postgres throws on
 *  malformed UUIDs, and a clean 400 with no DB round trip beats a generic 500. */
export function isValidUUID(value: string): boolean {
  return UUID_RE.test(value)
}

export function isStickyColorName(value: unknown): value is StickyColorName {
  return typeof value === 'string' && value in STICKY_COLORS
}

type NoteRow = typeof notes.$inferSelect
type TagRow = typeof tags.$inferSelect

export function mapTagRow(row: TagRow): Tag {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    color: row.color,
    // Non-null assertion: createdAt has .defaultNow(), so Postgres always
    // populates it on insert — our code never explicitly writes `null` here.
    createdAt: row.createdAt!.toISOString(),
  }
}

export function mapNoteFields(row: NoteRow): Note {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    content: row.content as JSONContent | null,
    color: isStickyColorName(row.color) ? row.color : 'default',
    isPinned: row.isPinned ?? false,
    isArchived: row.isArchived ?? false,
    boardColumnId: row.boardColumnId,
    boardPosition: row.boardPosition ?? 0,
    wordCount: row.wordCount ?? 0,
    createdAt: row.createdAt!.toISOString(),
    updatedAt: row.updatedAt!.toISOString(),
  }
}

/**
 * Flattens Drizzle's relational-query shape (`noteTags: [{ tag: TagRow }]`,
 * from `with: { noteTags: { with: { tag: true } } }`) into NoteWithTags.tags.
 * No null-filtering on `tag` — noteTags.tagId has a NOT NULL FK with
 * onDelete: 'cascade', so every junction row's tag is guaranteed to exist.
 */
export function mapNoteWithTags(row: NoteRow & { noteTags: { tag: TagRow }[] }): NoteWithTags {
  return {
    ...mapNoteFields(row),
    tags: row.noteTags.map((nt) => mapTagRow(nt.tag)),
  }
}