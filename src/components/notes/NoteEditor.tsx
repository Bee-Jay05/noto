'use client'

// components/notes/NoteEditor.tsx
//
// Drop-in path: components/notes/NoteEditor.tsx
//
// Required globals.css additions (Placeholder extension CSS + task-list):
//
//   .tiptap p.is-editor-empty:first-child::before,
//   .tiptap .is-empty::before {
//     content: attr(data-placeholder);
//     float: left;
//     color: #d1d5db; /* gray-300 */
//     pointer-events: none;
//     height: 0;
//   }
//
//   .tiptap ul[data-type="taskList"] { list-style: none; padding: 0; }
//   .tiptap ul[data-type="taskList"] li { display: flex; align-items: flex-start; gap: 0.5rem; }
//   .tiptap ul[data-type="taskList"] li > label { margin-top: 0.2rem; user-select: none; }
//
// Required tailwind.config.ts:
//   plugins: [require('@tailwindcss/typography')]

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import TiptapUnderline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { TextStyleKit } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Typography from '@tiptap/extension-typography'
import { createLowlight, common } from 'lowlight'
import type { JSONContent } from '@tiptap/core'
import { Maximize2, Minimize2 } from 'lucide-react'

import { useNotesStore } from '@/store/notesStore'
import { useNote, useUpdateNote } from '@/hooks/useNotes'
import { Skeleton } from '@/components/ui/skeleton'

import { SlashCommand } from './editor/SlashCommand'
import EditorHeader from './editor/EditorHeader'
import FixedToolbar from './editor/FixedToolbar'
import FloatingToolbar from './editor/FloatingToolbar'
import type { NoteWithTags } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// Lowlight — `common` registers ~30 languages (~80 KB) instead of the full
// ~200-language `all` bundle (~600 KB). Enough for a notes app.
// ─────────────────────────────────────────────────────────────────────────────

const lowlight = createLowlight(common)

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type SaveStatus = 'idle' | 'saving' | 'saved'

// ─────────────────────────────────────────────────────────────────────────────
// NoteEditor
// ─────────────────────────────────────────────────────────────────────────────

interface NoteEditorProps {
  onDelete: (note: NoteWithTags) => void
  onTogglePin: (note: NoteWithTags) => void
  onToggleArchive: (note: NoteWithTags) => void
}

export default function NoteEditor({ 
  onDelete,
  onTogglePin,
  onToggleArchive
}: NoteEditorProps) {
  // ── Store ──────────────────────────────────────────────────────────────────
  const selectedNoteId = useNotesStore((s) => s.selectedNoteId)
  const isFocusMode = useNotesStore((s) => s.isFocusMode)
  const toggleFocusMode = useNotesStore((s) => s.toggleFocusMode)

  // ── Server state ───────────────────────────────────────────────────────────
  const { data: note, isLoading } = useNote(selectedNoteId ?? undefined)
  const updateNote = useUpdateNote()

  // ── Local UI state ─────────────────────────────────────────────────────────
  const [localTitle, setLocalTitle]         = useState('')
  const [saveStatus, setSaveStatus]         = useState<SaveStatus>('idle')
  const [lastSavedAt, setLastSavedAt]       = useState<Date | null>(null)
  const [isAIPanelOpen, setIsAIPanelOpen]   = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  // ── Refs ───────────────────────────────────────────────────────────────────
  const titleInputRef = useRef<HTMLInputElement>(null)
  const timerRef      = useRef<ReturnType<typeof setTimeout> | null>(null)

  // `latestRef` gives the debounced save access to fresh values without being
  // re-created every time dependencies change. This is the critical fix for the
  // stale-closure bug in the original useCallback(debounce(...), [deps]) pattern:
  // that version created a NEW debounced function whenever selectedNoteId or
  // updateNote changed, silently cancelling any pending save mid-debounce.
  const latestRef = useRef({
    noteId:       selectedNoteId,
    mutateAsync:  updateNote.mutateAsync,
    setSaveStatus,
    setLastSavedAt,
  })

  // Always keep the ref current — runs on every render, before any effects.
  // This is safe because ref.current mutations don't trigger re-renders.
  latestRef.current.noteId      = selectedNoteId
  latestRef.current.mutateAsync = updateNote.mutateAsync

  // `localTitleRef` gives `useEditor.onUpdate` access to the latest title
  // without the editor callback being re-created on every keystroke.
  const localTitleRef = useRef(localTitle)
  localTitleRef.current = localTitle

  // ── Stable debounced save ──────────────────────────────────────────────────
  //
  // `useCallback([], ...)` — truly stable, created once, never re-created.
  // All dynamic values (noteId, mutateAsync, save status setters) are read
  // from `latestRef` at call time, so the closure is never stale.
  // React guarantees `setSaveStatus` / `setLastSavedAt` are stable references,
  // so they're safe to inline here without the ref (but they're in the ref
  // anyway for a single source of truth).
  const triggerSave = useCallback(
    (content: JSONContent | null, title: string) => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current)
      }

      // Show saving indicator immediately — don't wait for the 800ms debounce
      // to fire. This makes the UI feel responsive while still batching writes.
      setSaveStatus('saving')

      timerRef.current = setTimeout(async () => {
        const { noteId, mutateAsync } = latestRef.current
        if (!noteId) return

        try {
          await mutateAsync({
            id: noteId,
            data: {
              title,
              // Omit content if it's null to avoid overwriting with empty state
              ...(content !== null ? { content } : {}),
            },
          })
          setSaveStatus('saved')
          setLastSavedAt(new Date())
        } catch (err) {
          console.error('[NoteEditor] autosave failed:', err)
          setSaveStatus('idle')
        }
      }, 800)
    },
    [] // Intentionally empty — reads everything from refs
  )

  // ── Tiptap editor ─────────────────────────────────────────────────────────
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Heading: disable StarterKit's version; we use @tiptap/extension-heading
        // so it can be imported and configured separately without a duplicate-
        // extension conflict.
        heading: false,
        // CodeBlock: disable StarterKit's version; CodeBlockLowlight replaces it.
        codeBlock: false,
      }),

      Heading.configure({ levels: [1, 2, 3] }),

      Placeholder.configure({
        // Single placeholder for the first paragraph only.
        // If you want per-node placeholders (heading vs. paragraph), change
        // to the function form:
        //   placeholder: ({ node }) => node.type.name === 'heading' ? '…' : '…'
        placeholder: "Write something, or type '/' for commands…",
        showOnlyCurrent: false,
      }),

      // CharacterCount must come BEFORE `onUpdate` reads it.
      // Tiptap initialises extensions left-to-right, so storage.characterCount
      // is available from the first `onUpdate` callback.
      CharacterCount,

      TiptapUnderline,

      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 underline underline-offset-2 cursor-pointer hover:text-blue-700',
          rel: 'noopener noreferrer',
        },
      }),

      TaskList,
      TaskItem.configure({ nested: true }),

      CodeBlockLowlight.configure({ lowlight }),

      // TextStyle is required by Color — it provides the <span style="…"> wrapper.
      TextStyleKit,
      Color,

      Highlight.configure({ multicolor: true }),

      // Typography smart-quotes, em-dashes, ellipses, etc.
      Typography,

      SlashCommand,
    ],

    // Seed with note content when the editor first mounts.
    // When the user switches notes, a separate useEffect calls setContent.
    content: note?.content ?? '',

    editorProps: {
      attributes: {
        // Tailwind Typography classes go on the ProseMirror element directly.
        // prose-gray = slightly softer than default prose-black headings.
        // min-h-[480px] prevents the editor from collapsing when empty.
        class: [
          'prose prose-gray dark:prose-invert max-w-none',
          'focus:outline-none',
          'min-h-[480px] pb-40',
          // Tiptap code blocks use <pre><code>. The typography plugin
          // styles these with overflow-x-auto by default.
        ].join(' '),
      },
    },

    // IMPORTANT: prevents SSR hydration mismatch.
    // Without this, Tiptap renders contenteditable on the server, and the
    // client-side hydration sees a different DOM → "Prop className did not
    // match" warning + potential broken state.
    immediatelyRender: false,

    onUpdate: ({ editor }) => {
      // localTitleRef.current is always the latest title — no stale closure.
      triggerSave(editor.getJSON(), localTitleRef.current)
    },
  })

  // ── Effects ────────────────────────────────────────────────────────────────

  // Sync local title state when the selected note changes.
  // Dep: `note?.id` (not `note` itself) — avoids re-running when the note's
  // content changes from an optimistic update mid-typing.
  useEffect(() => {
    if (!note) return
    setLocalTitle(note.title)
    setSaveStatus('idle')
    setLastSavedAt(null)

    // Auto-focus + select title for new notes named 'Untitled'
    requestAnimationFrame(() => {
      if (!titleInputRef.current) return
      titleInputRef.current.focus()
      if (note.title === 'Untitled') titleInputRef.current.select()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id])

  // Sync editor content when the note changes.
  // Kept separate from the title effect for clarity — they have different
  // deps (note?.id + editor vs. note?.id alone).
  useEffect(() => {
    if (!editor || !note) return

    const current  = JSON.stringify(editor.getJSON())
    const incoming = JSON.stringify(note.content ?? '')
    if (current === incoming) return

    // { emitUpdate: false } = don't emit onUpdate → prevents triggering autosave from setContent
    editor.commands.setContent(note.content ?? '', { emitUpdate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id, editor])

  // Auto-clear 'saved' indicator after 2 s
  useEffect(() => {
    if (saveStatus !== 'saved') return
    const t = setTimeout(() => setSaveStatus('idle'), 2000)
    return () => clearTimeout(t)
  }, [saveStatus])

  // Cancel pending save on unmount (component removed mid-debounce window)
  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current)
      }
    },
    []
  )

  useEffect(() => {
    if (!isFocusMode) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        toggleFocusMode()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFocusMode, toggleFocusMode])

  useEffect(() => {
    if (!isFocusMode) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isFocusMode])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Listen for the AI-panel event dispatched by the /ai slash command.
  // Using a DOM event decouples the Tiptap ProseMirror plugin (which runs
  // outside the React tree) from this component's setState.
  useEffect(() => {
    const open = () => setIsAIPanelOpen(true)
    window.addEventListener('notevo:open-ai', open)
    return () => window.removeEventListener('notevo:open-ai', open)
  }, [])

  // ── Derived state ──────────────────────────────────────────────────────────

  // editor.storage.characterCount is populated by the CharacterCount extension.
  // Falls back to 0 safely during SSR and before the editor is ready.
  const wordCount =
    (editor?.storage.characterCount as { words?: () => number } | undefined)?.words?.() ?? 0

  // ── Render ─────────────────────────────────────────────────────────────────

  if (!selectedNoteId) return <EmptyState />
  if (isLoading)       return <EditorSkeleton />
  if (!note)           return <NoteNotFound />

  const editorShell = (
    <div
      className={[
        'flex flex-col overflow-hidden bg-white',
        isFocusMode ? 'fixed inset-0 z-9999 w-screen h-screen' : 'relative h-full',
      ].join(' ')}  
    >
      
      {/* Editor Header */}
      <div className="shrink-0">
        <div className="max-w-3xl mx-auto px-8 xl:px-12 pt-10">
          <EditorHeader
            note={note}
            title={localTitle}
            onTitleChange={(value) => {
              setLocalTitle(value)
              // Trigger save with current editor content + new title.
              // getJSON() is safe to call even when editor is null (returns '').
              triggerSave(editor?.getJSON() ?? null, value)
            }}
            wordCount={wordCount}
            saveStatus={saveStatus}
            lastSavedAt={lastSavedAt}
            onAIClick={() => setIsAIPanelOpen(true)}
            onDelete={() => onDelete(note)}
            onTogglePin={() => onTogglePin(note)}
            onToggleArchive={() => onToggleArchive(note)}
            titleRef={titleInputRef}
          />
          <div className="h-px bg-gray-100 mt-6" />
        </div>
      </div>

      {/* Scrollable Editor with Sticky Toolbar */}
      <div className="flex-1 overflow-y-auto">
        {/* Fixed Toolbar - Sticky within scroll container */}
        <div className="sticky top-0 z-50 bg-white border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-8 xl:px-12">
            <FixedToolbar
              editor={editor}
              onAIClick={() => setIsAIPanelOpen(true)}
            />
          </div>
        </div>

        {/* Editor Content */}
        <div className="max-w-3xl mx-auto px-8 xl:px-12 pt-8 pb-20">
          <EditorContent editor={editor} />

          {editor && <FloatingToolbar editor={editor} />}
        </div>
      </div>

      <button
        type="button"
        onClick={() => toggleFocusMode()}
        className="absolute bottom-5 right-5 z-40 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
        aria-label={isFocusMode ? 'Exit focus mode' : 'Enter focus mode'}
      >
        {isFocusMode ? (
          <Minimize2 size={15} />
        ) : (
          <Maximize2 size={15} />
        )}

        {isFocusMode ? 'Exit focus' : 'Focus mode'}
      </button>

      {/* ── AI Panel ───────────────────────────────────────────────────────
          Phase 10: replace this placeholder with the real <AIPanel /> component.
          The panel is intentionally outside the scroll container so it overlays
          the editor without pushing content.
      ──────────────────────────────────────────────────────────────────────── */}
      {isAIPanelOpen && (
        <div
          className="absolute inset-y-0 right-0 w-80 bg-white border-l border-gray-100
            shadow-[-8px_0_32px_rgba(0,0,0,0.06)] flex flex-col z-30"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="text-sm font-medium text-gray-900">AI Assistant</span>
            <button
              onClick={() => setIsAIPanelOpen(false)}
              className="text-gray-400 hover:text-gray-700 transition-colors"
              aria-label="Close AI panel"
            >
              ×
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-6">
            <p className="text-sm text-gray-400 text-center">
              AI panel — Phase 10
            </p>
          </div>
        </div>
      )}
    </div>
  )
  if (isFocusMode && isMounted) {
    return createPortal(editorShell, document.body)
  }

  return editorShell
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-states
// ─────────────────────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-8">
      <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center">
        {/* Inline SVG to avoid importing a Lucide icon for a rare render path */}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          className="text-gray-400">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
          <polyline points="14,2 14,8 20,8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <line x1="10" y1="9" x2="8" y2="9"/>
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">No note selected</p>
        <p className="text-xs text-gray-400 mt-1">
          Select a note from the list, or press&nbsp;
          <kbd className="font-mono text-gray-500">⌘N</kbd>
          &nbsp;to create one.
        </p>
      </div>
    </div>
  )
}

function EditorSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-8 xl:px-12 pt-10 space-y-4">
      <Skeleton className="h-10 w-3/4 rounded-lg" />
      <Skeleton className="h-3 w-48 rounded" />
      <div className="h-px bg-gray-100 mt-6" />
      <Skeleton className="h-4 w-full rounded" />
      <Skeleton className="h-4 w-5/6 rounded" />
      <Skeleton className="h-4 w-4/6 rounded" />
      <Skeleton className="h-4 w-full rounded mt-4" />
      <Skeleton className="h-4 w-3/4 rounded" />
    </div>
  )
}

function NoteNotFound() {
  return (
    <div className="flex items-center justify-center h-full">
      <p className="text-sm text-gray-400">Note not found or was deleted.</p>
    </div>
  )
}