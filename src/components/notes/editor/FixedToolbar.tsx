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

  const runCommand = (_name: string, command: () => boolean) => {
    try {
      return command()
    } catch {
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
    <div className="flex h-12 shrink-0 items-center gap-1">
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
                className={`flex size-8 items-center justify-center rounded-lg transition-all ${
                  active
                    ? 'bg-zinc-900 text-white shadow-[0_3px_8px_rgba(24,24,27,0.18)]'
                    : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700'
                }`}
              >
                <Icon size={15} strokeWidth={active ? 2.3 : 1.8} />
              </button>
            )
          })}

          {gi < groups.length - 1 && (
            <div className="mx-1 h-5 w-px shrink-0 bg-zinc-200" />
          )}
        </div>
      ))}

      <button
        onClick={onAIClick}
        className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#8FA8DF] bg-[#B0C4F2] px-3 text-[11px] font-bold text-[#1F2A3A] shadow-[0_4px_12px_rgba(176,196,242,0.38)] transition-all hover:-translate-y-px hover:border-[#7698D8] hover:bg-[#A2D6F0] hover:shadow-[0_6px_16px_rgba(162,214,240,0.38)] active:translate-y-0"
      >
        <Sparkles size={13} strokeWidth={1.9} />
        AI
      </button>
    </div>
  )
}