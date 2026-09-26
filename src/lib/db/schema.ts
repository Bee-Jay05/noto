import { relations } from 'drizzle-orm'
import { pgTable, uuid, text, boolean, integer, jsonb, timestamp, primaryKey } from 'drizzle-orm/pg-core'

export const notes = pgTable('notes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  title: text('title').notNull().default('Untitled'),
  content: jsonb('content'),              // Tiptap JSON doc
  color: text('color').default('#FAFAFA'),// Sticky note color
  isPinned: boolean('is_pinned').default(false),
  isArchived: boolean('is_archived').default(false),
  boardColumnId: uuid('board_column_id'), // FK → board_columns.id
  boardPosition: integer('board_position').default(0),
  wordCount: integer('word_count').default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const tags = pgTable('tags', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  name: text('name').notNull(),
  color: text('color').notNull().default('#94a3b8'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const noteTags = pgTable(
  'note_tags',
  {
    noteId: uuid('note_id')
      .notNull()
      .references(() => notes.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (t) => ({ pk: primaryKey({ columns: [t.noteId, t.tagId] }) })
)

export const boardColumns = pgTable('board_columns', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  title: text('title').notNull(),
  position: integer('position').notNull(),
  color: text('color').default('#f1f5f9'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const notesRelations = relations(notes, ({ many }) => ({
  noteTags: many(noteTags),
}))
 
export const tagsRelations = relations(tags, ({ many }) => ({
  noteTags: many(noteTags),
}))
 
export const noteTagsRelations = relations(noteTags, ({ one }) => ({
  note: one(notes, { fields: [noteTags.noteId], references: [notes.id] }),
  tag: one(tags, { fields: [noteTags.tagId], references: [tags.id] }),
}))