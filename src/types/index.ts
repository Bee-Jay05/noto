import type { JSONContent } from '@tiptap/core'
import type { notes, tags, noteTags, boardColumns } from '@/lib/db/schema'

export type { JSONContent }

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1 — NARROW DOMAIN TYPES
//
// These constrain fields that are stored as plain `text` or `string` in the DB
// but have a fixed set of valid values at the application level.
// Defining them here means a typo in any component or API handler is a
// compile-time error, not a silent runtime bug.
// ─────────────────────────────────────────────────────────────────────────────

export type ViewMode   = 'list' | 'editor' | 'board'
export type SortOption = 'newest' | 'oldest' | 'updated' | 'alphabetical'
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'
export type AIAssistMode = 'continue' | 'improve'

export type StickyColorName =
  | 'yellow'
  | 'green'
  | 'blue'
  | 'pink'
  | 'purple'
  | 'orange'
  | 'default'

// Defined here (not inside a component) so it's usable on both server and
// client — e.g. in API validation, color pickers, and card rendering.
export const STICKY_COLORS: Record<
  StickyColorName,
  { bg: string; shadow: string; text: string }
> = {
  yellow:  { bg: '#FEF08A', shadow: 'rgba(250, 204, 21, 0.4)',  text: '#713f12' },
  green:   { bg: '#BBF7D0', shadow: 'rgba(74, 222, 128, 0.4)',  text: '#14532d' },
  blue:    { bg: '#BAE6FD', shadow: 'rgba(56, 189, 248, 0.4)',  text: '#0c4a6e' },
  pink:    { bg: '#FBCFE8', shadow: 'rgba(244, 114, 182, 0.4)', text: '#831843' },
  purple:  { bg: '#E9D5FF', shadow: 'rgba(167, 139, 250, 0.4)', text: '#4c1d95' },
  orange:  { bg: '#FED7AA', shadow: 'rgba(251, 146, 60, 0.4)',  text: '#7c2d12' },
  default: { bg: '#FAFAFA', shadow: 'rgba(0, 0, 0, 0.08)',      text: '#111827' },
}

// `as const` makes this a readonly tuple of literal types, not just string[].
// TAG_COLORS[number] becomes a precise union of each hex string.
export const TAG_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899',
  '#64748b', '#0ea5e9',
] as const

export type TagColor = (typeof TAG_COLORS)[number]


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2 — BASE DATABASE TYPES
//
// Always derived from the Drizzle schema — never written by hand.
// When the schema changes, these update automatically and TypeScript surfaces
// every downstream breakage immediately.
//
// The one exception: JSONB columns. Drizzle infers `jsonb` as `unknown`
// because Postgres doesn't communicate the shape of JSON to the driver.
// We use `Omit<...> & { ... }` to replace `unknown` with the actual type.
// This is the correct pattern — not casting with `as`, which bypasses checks.
// ─────────────────────────────────────────────────────────────────────────────

type DrizzleNote = typeof notes.$inferSelect

export type Note = Omit<DrizzleNote, 'content' | 'color' | 'createdAt' | 'updatedAt'> & {
  content: JSONContent | null  // narrows `unknown` → Tiptap's doc shape
  color: StickyColorName       // narrows `string | null` → constrained union
  // Drizzle infers timestamp columns as `Date`, but NextResponse.json()
  // serializes Dates to ISO strings — and that's what the client actually
  // receives after `res.json()`. Typing these as `Date` here would silently
  // lie about the wire format. lib/api/notes.ts mappers call .toISOString()
  // explicitly so the type is accurate at every step, not just after an
  // invisible JSON.stringify conversion.
  createdAt: string
  updatedAt: string
}

// For insert operations. Drizzle makes DB-defaulted fields optional here,
// so you only pass what you're explicitly setting.
export type NewNote = Omit<typeof notes.$inferInsert, 'content' | 'color'> & {
  content?: JSONContent | null
  color?: StickyColorName
}

// Same Date → string correction as Note (see above) — Drizzle infers Date,
// the wire format is string.
export type Tag = Omit<typeof tags.$inferSelect, 'createdAt'> & { createdAt: string }
export type NewTag     = typeof tags.$inferInsert

export type NoteTag    = typeof noteTags.$inferSelect

// Same Date → string correction as Note.
export type BoardColumn = Omit<typeof boardColumns.$inferSelect, 'createdAt'> & { createdAt: string }
export type NewBoardColumn = typeof boardColumns.$inferInsert


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3 — COMPOSED / ENRICHED TYPES
//
// What your API routes actually return. Base types + their relations.
// Defining this contract here means every hook and component that consumes
// the API is guaranteed to agree on the shape.
// ─────────────────────────────────────────────────────────────────────────────

export type NoteWithTags = Note & {
  tags: Tag[]
}

export type ColumnWithNotes = BoardColumn & {
  notes: NoteWithTags[]
}

export type BoardData = {
  columns: ColumnWithNotes[]
  unassignedNotes: NoteWithTags[] // notes with no boardColumnId
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 4 — API OPERATION TYPES
//
// What your route handlers accept as request bodies.
// Kept separate from DB types — these are the public interface of your API,
// and they may intentionally differ from what the DB stores (e.g. `tagIds`
// at the API layer vs the junction table at the DB layer).
// ─────────────────────────────────────────────────────────────────────────────

export type CreateNoteInput = {
  title?: string
  content?: JSONContent
  color?: StickyColorName
  boardColumnId?: string
  tagIds?: string[]
}

// Only the fields a client is allowed to change.
// id, userId, createdAt are intentionally excluded.
export type UpdateNoteInput = Partial<{
  title: string
  content: JSONContent
  color: StickyColorName
  isPinned: boolean
  isArchived: boolean
  boardColumnId: string | null
  boardPosition: number
  wordCount: number
}>

// Board drag-and-drop operations
export type MoveNoteInput = {
  noteId: string
  targetColumnId: string
  newPosition: number
}

export type ReorderNotesInput = {
  columnId: string
  orderedNoteIds: string[] // full ordered array after the drag
}

export type CreateTagInput = {
  name: string
  color?: TagColor
}

export type UpdateColumnInput = Partial<{
  title: string
  color: string
  position: number
}>

// Passed as query params to GET /api/notes
export type NoteFilters = {
  tagIds?: string[]     // AND logic: note must have all selected tags
  isPinned?: boolean
  isArchived?: boolean
  sort?: SortOption
  search?: string
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 5 — API RESPONSE WRAPPER
//
// A discriminated union for every route handler response.
// The discriminant is `error: null` vs `error: string`.
//
// Why this matters: without this, callers access `res.data` without checking
// for errors first. With this union, TypeScript forces narrowing — you
// CANNOT access `res.data` unless you've confirmed `res.error === null`.
// ─────────────────────────────────────────────────────────────────────────────

export type ApiSuccess<T> = {
  data: T
  error: null
}

export type ApiError = {
  data: null
  error: string
  code?: number // HTTP status, e.g. 404, 401
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// Type guard — use in hooks and components after fetching:
//   const res = await fetchNotes()
//   if (isApiError(res)) { toast.error(res.error); return }
//   setNotes(res.data)  ← TypeScript now knows data is non-null
export function isApiError(res: ApiResponse<unknown>): res is ApiError {
  return res.error !== null
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 6 — SEARCH TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type SearchResult = {
  noteId: string
  title: string
  excerpt: string             // ~120-char snippet with the match in context
  matchType: 'title' | 'content'
  updatedAt: Date
  tags: Pick<Tag, 'id' | 'name' | 'color'>[]
}

export type SearchResponse = {
  results: SearchResult[]
  query: string
  totalCount: number
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 7 — AI TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type AISummarizeResponse = {
  bullets: string[]
  wordCount: number // word count of the original note, not the summary
}

export type AITagSuggestion = {
  name: string
  // Lets the UI decide how prominently to display the suggestion
  confidence: 'high' | 'medium'
}

export type AITagSuggestionResponse = {
  suggestions: AITagSuggestion[]
}

export type AIAssistRequest = {
  mode: AIAssistMode
  noteContent: string
  selectedText?: string // required when mode === 'improve'
}

export type AIAssistResponse = {
  result: string
  mode: AIAssistMode
}

export type AIUsageStatus = {
  used: number
  limit: number           // daily cap (20 per your roadmap)
  resetsAt: string        // ISO date string — next midnight UTC
  isExhausted: boolean
}


// ─────────────────────────────────────────────────────────────────────────────
// SECTION 8 — UI / ZUSTAND STORE TYPES
//
// State and actions are split into two interfaces deliberately.
// This makes the store definition easier to read and lets you pass only
// `NotesStoreState` to components that shouldn't trigger mutations.
//
// The full store type is their intersection: NotesStore = State & Actions.
// ─────────────────────────────────────────────────────────────────────────────

export type NotesStoreState = {
  activeView: ViewMode
  selectedNoteId: string | null

  isSearchOpen: boolean
  searchQuery: string

  activeTagFilters: string[]
  sortOption: SortOption
  showPinnedOnly: boolean
  showArchived: boolean

  isSidebarOpen: boolean
  isFocusMode: boolean
  saveStatus: SaveStatus
}

export type NotesStoreActions = {
  setActiveView: (view: ViewMode) => void
  setSelectedNoteId: (id: string | null) => void
  setIsSearchOpen: (open: boolean) => void
  setSearchQuery: (query: string) => void
  toggleTagFilter: (tagId: string) => void
  clearTagFilters: () => void
  setSortOption: (sort: SortOption) => void
  toggleSidebar: () => void
  toggleFocusMode: () => void
  setSaveStatus: (status: SaveStatus) => void
  resetFilters: () => void
}

export type NotesStore = NotesStoreState & NotesStoreActions