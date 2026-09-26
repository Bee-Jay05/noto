// components/notes/editor/SlashCommand.ts
//
// Tiptap Extension: "/" slash command menu.
//
// Architecture:
//   SlashCommand (Extension)
//     └── Suggestion (ProseMirror plugin from @tiptap/extension-suggestion)
//           └── CommandsList (React component via ReactRenderer + tippy.js)
//
// The AI command uses a DOM CustomEvent to open NoteEditor's AI panel,
// keeping ProseMirror plugin code decoupled from React state entirely.

import { Extension, type Editor, type Range } from '@tiptap/core'
import Suggestion from '@tiptap/suggestion'
import { ReactRenderer } from '@tiptap/react'
import tippy, { type Instance } from 'tippy.js'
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
import CommandsList, { type CommandsListRef } from './CommandsList'

// ─────────────────────────────────────────────────────────────────────────────
// Command type
// ─────────────────────────────────────────────────────────────────────────────

export interface CommandItem {
  id: string
  title: string
  description: string
  icon: LucideIcon
  command: (props: { editor: Editor; range: Range }) => void
}

// ─────────────────────────────────────────────────────────────────────────────
// Command definitions
// ─────────────────────────────────────────────────────────────────────────────

export const SLASH_COMMANDS: CommandItem[] = [
  {
    id: 'h1',
    title: 'Heading 1',
    description: 'Big section heading',
    icon: Heading1,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run(),
  },
  {
    id: 'h2',
    title: 'Heading 2',
    description: 'Medium section heading',
    icon: Heading2,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run(),
  },
  {
    id: 'h3',
    title: 'Heading 3',
    description: 'Small section heading',
    icon: Heading3,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run(),
  },
  {
    id: 'bullet',
    title: 'Bullet List',
    description: 'Unordered list of items',
    icon: List,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    id: 'numbered',
    title: 'Numbered List',
    description: 'Ordered list of items',
    icon: ListOrdered,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    id: 'todo',
    title: 'To-do List',
    description: 'Track tasks with checkboxes',
    icon: ListChecks,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleTaskList().run(),
  },
  {
    id: 'code',
    title: 'Code Block',
    description: 'Display code with syntax highlighting',
    icon: Code2,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    id: 'quote',
    title: 'Blockquote',
    description: 'Highlight a key passage',
    icon: Quote,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    id: 'divider',
    title: 'Divider',
    description: 'Visual separator between sections',
    icon: Minus,
    command: ({ editor, range }) =>
      editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
  {
    id: 'ai',
    title: 'AI Assistant',
    description: 'Generate or improve content with AI',
    icon: Sparkles,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run()
      // Dispatch a DOM event — keeps this ProseMirror plugin code fully
      // decoupled from React state. NoteEditor.tsx listens for this event
      // and opens the AI panel.
      window.dispatchEvent(new CustomEvent('notevo:open-ai'))
    },
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Query filtering
// ─────────────────────────────────────────────────────────────────────────────

function filterCommands(query: string): CommandItem[] {
  const q = query.toLowerCase().trim()
  if (!q) return SLASH_COMMANDS
  return SLASH_COMMANDS.filter(
    ({ id, title, description }) =>
      id.startsWith(q) ||
      title.toLowerCase().includes(q) ||
      description.toLowerCase().includes(q)
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Extension
// ─────────────────────────────────────────────────────────────────────────────

export const SlashCommand = Extension.create({
  name: 'slashCommand',

  addProseMirrorPlugins() {
    return [
      Suggestion<CommandItem>({
        editor: this.editor,

        // Trigger character
        char: '/',

        // false = allow "/" anywhere a space precedes it, not just line-start.
        // Matches Notion's behaviour: slash commands work anywhere in a paragraph
        // as long as the "/" follows a space or the node is otherwise empty.
        startOfLine: false,

        // IMPORTANT: do NOT set allowedPrefixes: null here.
        // null means "any character can precede /", which causes the command
        // menu to fire inside URLs (https://) and file paths (src/index.ts).
        // The default value is [' '] — only trigger when "/" follows a space
        // or appears at the start of the text content of a node.
        // allowedPrefixes: default → [' ']

        // Items returned for each keypress
        items: ({ query }) => filterCommands(query),

        // Called when the user selects a command (via click or Enter).
        // `props` is the selected CommandItem (renamed here to avoid confusion
        // with the outer SuggestionProps argument of the same name).
        command: ({ editor, range, props: selectedItem }) => {
          selectedItem.command({ editor, range })
          editor.view.focus()
        },

        // ── Popup lifecycle ──────────────────────────────────────────────
        //
        // ReactRenderer mounts CommandsList into a detached DOM node managed
        // by Tiptap. Tippy.js handles positioning — it reads the editor
        // cursor position via `clientRect` and places the popup absolutely.
        //
        // We intentionally import no Tippy CSS. Our CommandsList component
        // uses Tailwind for all visual styling; Tippy only provides positioning
        // and portal management here.
        render: () => {
          let renderer: ReactRenderer<CommandsListRef>
          let popup: Instance[]

          return {
            onStart(props) {
              renderer = new ReactRenderer(CommandsList, {
                props,
                editor: props.editor,
              })

              // clientRect can be null if the editor hasn't laid out yet.
              // Guard here to avoid a tippy crash on edge-case rapid typing.
              if (!props.clientRect) return

              popup = tippy('body', {
                getReferenceClientRect: props.clientRect as () => DOMRect,
                appendTo: () => document.body,
                content: renderer.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
                arrow: false,
                offset: [0, 8],
                maxWidth: 'none',
              }) as Instance[]
            },

            onUpdate(props) {
              renderer.updateProps(props)
              if (!props.clientRect || !popup?.[0]) return
              popup[0].setProps({ getReferenceClientRect: props.clientRect as () => DOMRect })
            },

            onKeyDown({ event }) {
              // Let Escape close the popup without passing through to the editor
              if (event.key === 'Escape') {
                popup?.[0]?.hide()
                renderer.destroy()
                return true
              }
              // Delegate arrow keys + Enter to the CommandsList component
              return renderer.ref?.onKeyDown({ event }) ?? false
            },

            onExit() {
              popup?.[0]?.destroy()
              renderer.destroy()
            },
          }
        },
      }),
    ]
  },
})