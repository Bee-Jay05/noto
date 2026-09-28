'use client'

// components/notes/editor/FixedToolbar.tsx
//
// Static toolbar anchored above the editor. Renders nothing if the editor
// hasn't mounted yet (editor === null during SSR and initial hydration).

import type { Editor } from '@tiptap/core'
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Code2,
  Quote,
  Minus,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface ToolbarItem {
  icon: LucideIcon
  label: string
  action: () => void
  isActive: () => boolean
}

export interface FixedToolbarProps {
  editor: Editor | null
  onAIClick: () => void
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function FixedToolbar({ editor, onAIClick }: FixedToolbarProps) {
  if (!editor) return null

  console.log('[FixedToolbar] Mounted with editor:', editor.isActive)

  // Helper to run commands with error handling and logging
  const runCommand = (name: string, command: () => boolean) => {
    try {
      const result = command()
      console.log(`[Toolbar] ${name}:`, result)
      return result
    } catch (e) {
      console.error(`[Toolbar] ${name} error:`, e)
      return false
    }
  }

  // Groups are separated by visual dividers. Defining them here (inside the
  // component) lets `editor.chain().focus()` capture the live editor instance
  // rather than a stale closure from module scope.
  const groups: ToolbarItem[][] = [
    // Headings
    [
      {
        icon: Heading1,
        label: 'Heading 1',
        action: () => runCommand('H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run()),
        isActive: () => editor.isActive('heading', { level: 1 }),
      },
      {
        icon: Heading2,
        label: 'Heading 2',
        action: () => runCommand('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run()),
        isActive: () => editor.isActive('heading', { level: 2 }),
      },
      {
        icon: Heading3,
        label: 'Heading 3',
        action: () => runCommand('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run()),
        isActive: () => editor.isActive('heading', { level: 3 }),
      },
    ],
    // Lists
    [
      {
        icon: List,
        label: 'Bullet list',
        action: () => runCommand('BulletList', () => editor.chain().focus().toggleBulletList().run()),
        isActive: () => editor.isActive('bulletList'),
      },
      {
        icon: ListOrdered,
        label: 'Numbered list',
        action: () => runCommand('OrderedList', () => editor.chain().focus().toggleOrderedList().run()),
        isActive: () => editor.isActive('orderedList'),
      },
      {
        icon: ListChecks,
        label: 'Task list',
        action: () => runCommand('TaskList', () => editor.chain().focus().toggleTaskList().run()),
        isActive: () => editor.isActive('taskList'),
      },
    ],
    // Code & Quote
    [
      {
        icon: Code2,
        label: 'Code block',
        action: () => runCommand('CodeBlock', () => editor.chain().focus().toggleCodeBlock().run()),
        isActive: () => editor.isActive('codeBlock'),
      },
      {
        icon: Quote,
        label: 'Blockquote',
        action: () => runCommand('Blockquote', () => editor.chain().focus().toggleBlockquote().run()),
        isActive: () => editor.isActive('blockquote'),
      },
    ],
    // Misc
    [
      {
        icon: Minus,
        label: 'Divider',
        action: () => runCommand('HorizontalRule', () => editor.chain().focus().setHorizontalRule().run()),
        isActive: () => false,
      },
    ],
  ]

  return (
    <div className="flex items-center gap-0.5 px-3 h-10 shrink-0">
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {group.map(({ icon: Icon, label, action, isActive }) => {
            const active = isActive()
            return (
              <button
                key={label}
                onClick={action}
                title={label}
                aria-label={label}
                aria-pressed={active}
                className={[
                  'p-1.5 rounded-md transition-colors duration-100',
                  active
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700',
                ].join(' ')}
              >
                <Icon size={14} strokeWidth={active ? 2.4 : 1.8} />
              </button>
            )
          })}

          {/* Divider between groups */}
          {gi < groups.length - 1 && (
            <div className="w-px h-4 bg-gray-200 mx-1 shrink-0" />
          )}
        </div>
      ))}

      {/* AI — right-aligned, visually distinct */}
      <button
        onClick={onAIClick}
        className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg
          text-xs font-medium text-gray-500
          border border-gray-200 bg-white
          hover:border-gray-300 hover:text-gray-800
          transition-colors duration-150 shrink-0"
      >
        <Sparkles size={12} strokeWidth={1.8} />
        <span>AI</span>
      </button>
    </div>
  )
}