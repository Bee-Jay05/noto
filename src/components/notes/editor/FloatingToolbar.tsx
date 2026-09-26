'use client'

// components/notes/editor/FloatingToolbar.tsx
//
// Tiptap BubbleMenu — appears over selected text.
// Two render modes controlled by `showLinkInput` state:
//   - Normal mode: Bold / Italic / Underline / Strike / Link / Code / Highlight
//   - Link mode:   URL input + Apply/Remove/Cancel

import { useCallback, useRef, useState } from 'react'
import { BubbleMenu } from '@tiptap/react/menus'
import type { Editor } from '@tiptap/core'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link,
  Link2Off,
  Code,
  Check,
  Highlighter,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const HIGHLIGHT_COLORS = [
  { hex: '#fef08a', label: 'Yellow'  },
  { hex: '#bbf7d0', label: 'Green'   },
  { hex: '#bae6fd', label: 'Blue'    },
  { hex: '#fbcfe8', label: 'Pink'    },
  { hex: '#e9d5ff', label: 'Purple'  },
  { hex: '#fed7aa', label: 'Orange'  },
] as const

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface FloatingToolbarProps {
  editor: Editor
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function FloatingToolbar({ editor }: FloatingToolbarProps) {
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const linkInputRef = useRef<HTMLInputElement>(null)

  // Ref mirror of `showLinkInput` — captured by `shouldShow` closure without
  // going stale, because the function is created once but always reads from ref.
  const showLinkRef = useRef(false)
  showLinkRef.current = showLinkInput

  // ── Link handlers ──────────────────────────────────────────────────────

  const openLinkInput = useCallback(() => {
    const existing = editor.getAttributes('link').href as string | undefined
    setLinkUrl(existing ?? '')
    setShowLinkInput(true)
    setTimeout(() => linkInputRef.current?.focus(), 20)
  }, [editor])

  const applyLink = useCallback(() => {
    const url = linkUrl.trim()
    if (!url) {
      // Empty URL → remove the link
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    } else {
      const href = url.startsWith('http') ? url : `https://${url}`
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    setShowLinkInput(false)
    setLinkUrl('')
  }, [editor, linkUrl])

  const removeLink = useCallback(() => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    setShowLinkInput(false)
    setLinkUrl('')
  }, [editor])

  const cancelLink = useCallback(() => {
    setShowLinkInput(false)
    setLinkUrl('')
  }, [])

  return (
    <BubbleMenu
      editor={editor}
      options={{
        placement: 'top',
        offset: 8,
      }}
      shouldShow={({ editor: e, state }) => {
        // Keep the menu visible while the link input is open — the selection
        // may collapse when the user clicks into the input, which would
        // normally hide the menu.
        if (showLinkRef.current) return true

        const { from, to } = state.selection
        const hasSelection = from !== to

        // Never show over code blocks; the user is likely selecting to copy
        if (e.isActive('codeBlock')) return false

        return hasSelection
      }}
      // Dark pill container. Children define left/right sections with
      // `divide-x divide-white/10` between them.
      className="flex items-stretch bg-gray-900 rounded-xl
        shadow-[0_8px_32px_rgba(0,0,0,0.24),0_2px_8px_rgba(0,0,0,0.12)]
        overflow-hidden divide-x divide-white/10"
    >
      {showLinkInput ? (
        // ── Link input mode ────────────────────────────────────────────────
        <div className="flex items-center gap-1.5 px-3 py-1.5">
          <input
            ref={linkInputRef}
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); applyLink() }
              if (e.key === 'Escape') cancelLink()
            }}
            placeholder="https://…"
            className="bg-transparent text-white text-sm w-52
              placeholder:text-white/25 border-none outline-none focus:ring-0"
          />

          {/* Apply */}
          <button
            onMouseDown={(e) => { e.preventDefault(); applyLink() }}
            aria-label="Apply link"
            className="p-1 text-white/60 hover:text-white transition-colors"
          >
            <Check size={13} strokeWidth={2.5} />
          </button>

          {/* Remove — only shown when a link is already active */}
          {editor.isActive('link') && (
            <button
              onMouseDown={(e) => { e.preventDefault(); removeLink() }}
              aria-label="Remove link"
              className="p-1 text-white/60 hover:text-red-400 transition-colors"
            >
              <Link2Off size={13} strokeWidth={1.8} />
            </button>
          )}

          {/* Cancel */}
          <button
            onMouseDown={(e) => { e.preventDefault(); cancelLink() }}
            className="text-xs text-white/30 hover:text-white/60
              transition-colors px-1 leading-none"
          >
            Cancel
          </button>
        </div>
      ) : (
        // ── Normal toolbar ─────────────────────────────────────────────────
        <>
          {/* Marks */}
          <div className="flex items-center gap-0.5 px-1 py-1">
            {(
              [
                {
                  icon: Bold,
                  label: 'Bold',
                  action: () => editor.chain().focus().toggleBold().run(),
                  active: editor.isActive('bold'),
                },
                {
                  icon: Italic,
                  label: 'Italic',
                  action: () => editor.chain().focus().toggleItalic().run(),
                  active: editor.isActive('italic'),
                },
                {
                  icon: Underline,
                  label: 'Underline',
                  action: () => editor.chain().focus().toggleUnderline().run(),
                  active: editor.isActive('underline'),
                },
                {
                  icon: Strikethrough,
                  label: 'Strikethrough',
                  action: () => editor.chain().focus().toggleStrike().run(),
                  active: editor.isActive('strike'),
                },
              ] as const
            ).map(({ icon: Icon, label, action, active }) => (
              <button
                key={label}
                onMouseDown={(e) => { e.preventDefault(); action() }}
                title={label}
                aria-label={label}
                aria-pressed={active}
                className={[
                  'p-1.5 rounded-lg transition-colors duration-100',
                  active
                    ? 'bg-white/20 text-white'
                    : 'text-white/55 hover:text-white hover:bg-white/10',
                ].join(' ')}
              >
                <Icon size={13} strokeWidth={active ? 2.4 : 1.8} />
              </button>
            ))}
          </div>

          {/* Link + inline Code */}
          <div className="flex items-center gap-0.5 px-1 py-1">
            <button
              onMouseDown={(e) => { e.preventDefault(); openLinkInput() }}
              title="Link"
              aria-label="Add or edit link"
              className={[
                'p-1.5 rounded-lg transition-colors duration-100',
                editor.isActive('link')
                  ? 'bg-white/20 text-white'
                  : 'text-white/55 hover:text-white hover:bg-white/10',
              ].join(' ')}
            >
              <Link size={13} strokeWidth={1.8} />
            </button>
            <button
              onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleCode().run() }}
              title="Inline code"
              aria-label="Inline code"
              className={[
                'p-1.5 rounded-lg transition-colors duration-100',
                editor.isActive('code')
                  ? 'bg-white/20 text-white'
                  : 'text-white/55 hover:text-white hover:bg-white/10',
              ].join(' ')}
            >
              <Code size={13} strokeWidth={1.8} />
            </button>
          </div>

          {/* Highlight swatches */}
          <div className="flex items-center gap-1.5 px-2.5 py-1">
            {HIGHLIGHT_COLORS.map(({ hex, label }) => {
              const active = editor.isActive('highlight', { color: hex })
              return (
                <button
                  key={hex}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    active
                      ? editor.chain().focus().unsetHighlight().run()
                      : editor.chain().focus().setHighlight({ color: hex }).run()
                  }}
                  title={`Highlight ${label}`}
                  aria-label={`Highlight ${label}`}
                  aria-pressed={active}
                  className={[
                    'w-3.5 h-3.5 rounded-full transition-all duration-100',
                    active
                      ? 'scale-125 ring-2 ring-white/60 ring-offset-1 ring-offset-gray-900'
                      : 'hover:scale-110',
                  ].join(' ')}
                  style={{ backgroundColor: hex }}
                />
              )
            })}
          </div>
        </>
      )}
    </BubbleMenu>
  )
}